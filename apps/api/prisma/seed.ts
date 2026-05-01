import { PrismaClient, Category } from "@prisma/client";
import * as argon2 from "argon2";

const prisma = new PrismaClient();

const WILAYAS = [
  "Adrar",
  "Chlef",
  "Laghouat",
  "Oum El Bouaghi",
  "Batna",
  "Bejaia",
  "Biskra",
  "Bechar",
  "Blida",
  "Bouira",
  "Tamanrasset",
  "Tebessa",
  "Tlemcen",
  "Tiaret",
  "Tizi Ouzou",
  "Algiers",
  "Djelfa",
  "Jijel",
  "Setif",
  "Saida",
  "Skikda",
  "Sidi Bel Abbes",
  "Annaba",
  "Guelma",
  "Constantine",
  "Medea",
  "Mostaganem",
  "Msila",
  "Mascara",
  "Ouargla",
  "Oran",
  "El Bayadh",
  "Illizi",
  "Bordj Bou Arreridj",
  "Boumerdes",
  "El Tarf",
  "Tindouf",
  "Tissemsilt",
  "El Oued",
  "Khenchela",
  "Souk Ahras",
  "Tipaza",
  "Mila",
  "Ain Defla",
  "Naama",
  "Ain Temouchent",
  "Ghardaia",
  "Relizane",
  "El M'Ghair",
  "El Menia",
  "Ouled Djellal",
  "Bordj Baji Mokhtar",
  "Beni Abbes",
  "Timimoun",
  "Touggourt",
  "Djanet",
  "In Salah",
  "In Guezzam",
  "Aflou",
  "Barika",
  "Ksar Chellala",
  "Messaad",
  "Ain Oussera",
  "Boussaada",
  "El Abiodh Sidi Cheikh",
  "El Kantara",
  "Bir El Ater",
  "Ksar El Boukhari",
  "El Aricha"
];

const parseFee = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const categories = [
  {
    slug: "wedding-bouquets",
    name: { en: "Wedding Bouquets", fr: "Bouquets de mariage" },
    description: {
      en: "Signature bridal silhouettes with couture finishing.",
      fr: "Silhouettes de mariée avec finition couture."
    }
  },
  {
    slug: "engagement-henna",
    name: { en: "Engagement / Henna", fr: "Fiançailles / Henna" },
    description: {
      en: "Soft tones and luxurious textures for celebrations.",
      fr: "Tons doux et textures luxueuses pour célébrations."
    }
  },
  {
    slug: "gifts",
    name: { en: "Gifts", fr: "Cadeaux" },
    description: {
      en: "Petite arrangements designed for meaningful moments.",
      fr: "Petits arrangements pour les moments précieux."
    }
  },
  {
    slug: "table-decor",
    name: { en: "Table & Decor", fr: "Table & Décor" },
    description: {
      en: "Statement pieces for receptions and dinner tables.",
      fr: "Pièces pour réceptions et tables élégantes."
    }
  }
];

const products = [
  {
    slug: "lumiere-pearl",
    name: { en: "Lumiere Pearl", fr: "Lumiere Pearl" },
    description: {
      en: "Lavender-toned bouquet with pearl accents.",
      fr: "Bouquet lavande avec accents perle."
    },
    priceCents: 3000,
    categorySlug: "wedding-bouquets"
  },
  {
    slug: "amour-eternel",
    name: { en: "Amour Eternel", fr: "Amour Eternel" },
    description: {
      en: "Romantic roses with soft ivory petals.",
      fr: "Roses romantiques aux pétales ivoire."
    },
    priceCents: 3000,
    categorySlug: "wedding-bouquets"
  },
  {
    slug: "soft-reverie",
    name: { en: "Soft Reverie", fr: "Soft Reverie" },
    description: {
      en: "Muted blush palette for intimate ceremonies.",
      fr: "Palette blush pour cérémonies intimes."
    },
    priceCents: 3000,
    categorySlug: "engagement-henna"
  },
  {
    slug: "rose-atelier",
    name: { en: "Rose Atelier", fr: "Rose Atelier" },
    description: {
      en: "Couture rose bouquet with satin wrap.",
      fr: "Bouquet rose couture avec ruban satin."
    },
    priceCents: 3000,
    categorySlug: "gifts"
  }
];

const pages = [
  {
    slug: "about",
    title: { en: "About Flora", fr: "À propos" },
    content: {
      en: "Flora creates elegant wedding bouquets and custom florals.",
      fr: "Flora crée des bouquets de mariage élégants."
    }
  },
  {
    slug: "shipping",
    title: { en: "Shipping", fr: "Livraison" },
    content: {
      en: "Delivery in 1–3 days with ZR Express.",
      fr: "Livraison en 1–3 jours avec ZR Express."
    }
  },
  {
    slug: "payment",
    title: { en: "Payment", fr: "Paiement" },
    content: { en: "Cash on delivery available.", fr: "Paiement à la livraison." }
  },
  {
    slug: "faq",
    title: { en: "FAQ", fr: "FAQ" },
    content: {
      en: "Contact us for any questions.",
      fr: "Contactez-nous pour toute question."
    }
  }
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@flora.local";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "FloraAdmin123!";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail }
  });

  if (!existingAdmin) {
    const passwordHash = await argon2.hash(adminPassword);
    await prisma.adminUser.create({
      data: { email: adminEmail, passwordHash, role: "ADMIN" }
    });
  }

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        namePlain: (category.name.en ?? category.slug).toLowerCase()
      },
      create: {
        slug: category.slug,
        name: category.name,
        description: category.description,
        namePlain: (category.name.en ?? category.slug).toLowerCase()
      }
    });
  }

  const categoryMap: Category[] = await prisma.category.findMany();
  const categoriesBySlug = new Map(
    categoryMap.map((category) => [category.slug, category.id])
  );

  for (const product of products) {
    const categoryId = categoriesBySlug.get(product.categorySlug);
    if (!categoryId) {
      continue;
    }

    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        namePlain: (product.name.en ?? product.slug).toLowerCase(),
        priceCents: product.priceCents,
        categoryId
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        namePlain: (product.name.en ?? product.slug).toLowerCase(),
        priceCents: product.priceCents,
        currency: "DZD",
        categoryId,
        isPublished: true,
        isAvailable: true,
        stock: 10
      }
    });
  }

  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {
        title: page.title,
        content: page.content,
        status: "PUBLISHED"
      },
      create: {
        slug: page.slug,
        title: page.title,
        content: page.content,
        status: "PUBLISHED"
      }
    });
  }

  const settings = await prisma.settings.findFirst();
  if (!settings) {
    const defaultHomeFee = parseFee(process.env.DEFAULT_HOME_FEE, 900);
    const defaultBureauFee = parseFee(process.env.DEFAULT_BUREAU_FEE, 600);
    const shippingFees = Object.fromEntries(
      WILAYAS.map((wilaya) => [wilaya, defaultHomeFee])
    );
    const shippingFeesBureau = Object.fromEntries(
      WILAYAS.map((wilaya) => [wilaya, defaultBureauFee])
    );

    await prisma.settings.create({
      data: {
        defaultShippingFee: defaultHomeFee,
        defaultShippingFeeBureau: defaultBureauFee,
        shippingFees,
        shippingFeesBureau,
        contactEmail: "hello@flora.local",
        contactPhone: "+213000000000",
        whatsapp: "+213000000000",
        socials: { instagram: "@flora" },
        codEnabled: true
      }
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
