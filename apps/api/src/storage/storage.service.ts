import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  CreateBucketCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client
} from "@aws-sdk/client-s3";
import { promises as fs } from "fs";
import * as path from "path";

type StorageDriver = "local" | "s3";

@Injectable()
export class StorageService {
  private readonly driver: StorageDriver;

  private readonly localDir: string;

  private readonly client: S3Client | null = null;
  private readonly bucket: string | null = null;
  private bucketEnsured = false;
  private ensuringPromise: Promise<void> | null = null;

  constructor(config: ConfigService) {
    const driver = (config.get<string>("STORAGE_DRIVER") ?? "local").toLowerCase();
    this.driver = driver === "s3" ? "s3" : "local";

    this.localDir = path.resolve(
      process.cwd(),
      config.get<string>("STORAGE_LOCAL_DIR") ?? "uploads"
    );

    if (this.driver === "s3") {
      const region = config.get<string>("S3_REGION") ?? "us-east-1";
      const endpoint = config.get<string>("S3_ENDPOINT");
      const accessKeyId = config.get<string>("S3_ACCESS_KEY");
      const secretAccessKey = config.get<string>("S3_SECRET_KEY");

      if (!accessKeyId || !secretAccessKey) {
        throw new InternalServerErrorException("S3 credentials not configured");
      }

      const bucket = config.get<string>("S3_BUCKET") ?? "";
      if (!bucket) {
        throw new InternalServerErrorException("S3 bucket not configured");
      }

      this.bucket = bucket;
      this.client = new S3Client({
        region,
        endpoint,
        credentials: { accessKeyId, secretAccessKey },
        forcePathStyle: Boolean(endpoint)
      });
    }
  }

  getDriver() {
    return this.driver;
  }

  private normalizeKey(key: string) {
    const input = key.replace(/\\/g, "/").replace(/^\/+/, "");
    const normalized = path.posix.normalize(input);
    const segments = normalized.split("/").filter(Boolean);

    if (!segments.length) {
      throw new InternalServerErrorException("Invalid storage key");
    }

    if (segments.some((segment) => segment === "." || segment === "..")) {
      throw new InternalServerErrorException("Invalid storage key");
    }

    return segments.join("/");
  }

  resolveLocalPath(key: string) {
    const normalized = this.normalizeKey(key);
    const fullPath = path.resolve(this.localDir, normalized);
    const relative = path.relative(this.localDir, fullPath);

    if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new InternalServerErrorException("Invalid storage key");
    }

    return fullPath;
  }

  private async ensureBucket() {
    if (this.driver !== "s3") return;

    const client = this.client;
    const bucket = this.bucket;
    if (!client || !bucket) return;
    if (this.bucketEnsured) return;
    if (this.ensuringPromise) return this.ensuringPromise;

    this.ensuringPromise = (async () => {
      try {
        await client.send(new HeadBucketCommand({ Bucket: bucket }));
        this.bucketEnsured = true;
      } catch (error: unknown) {
        const s3Error = error as {
          name?: string;
          message?: string;
          $metadata?: { httpStatusCode?: number };
        };
        if (s3Error.name === "NotFound" || s3Error.$metadata?.httpStatusCode === 404) {
          try {
            await client.send(new CreateBucketCommand({ Bucket: bucket }));
            this.bucketEnsured = true;
          } catch (createError) {
            console.error(`Failed to create bucket ${bucket}:`, createError);
            throw new InternalServerErrorException(
              `Could not create bucket ${bucket}: ${(createError as Error).message}`
            );
          }
        } else {
          console.error(`Error checking bucket ${bucket}:`, error);
          throw new InternalServerErrorException(
            `Cloud storage connection failed: ${s3Error.message ?? "Unknown error"}`
          );
        }
      } finally {
        this.ensuringPromise = null;
      }
    })();

    return this.ensuringPromise;
  }

  async upload(key: string, buffer: Buffer, contentType: string) {
    const normalizedKey = this.normalizeKey(key);

    try {
      if (this.driver === "local") {
        const filePath = this.resolveLocalPath(normalizedKey);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, buffer);
        return normalizedKey;
      }

      const client = this.client;
      const bucket = this.bucket;
      if (!client || !bucket) {
        throw new InternalServerErrorException("S3 client not configured");
      }

      await this.ensureBucket();
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: normalizedKey,
          Body: buffer,
          ContentType: contentType
        })
      );
      return normalizedKey;
    } catch (error) {
      console.error(`Storage upload error (key: ${key}):`, error);
      throw new InternalServerErrorException(
        `Failed to upload image: ${(error as Error).message}`
      );
    }
  }
}
