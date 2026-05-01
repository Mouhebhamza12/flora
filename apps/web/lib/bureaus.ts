export const BUREAUS_BY_WILAYA: Record<string, string[]> = {
  Adrar: ["Adrar Centre", "Cite 137 Logements"],
  Algiers: [
    "Bab Ezzouar",
    "Dar El Beida",
    "Birkhadem / Kouba",
    "El Harrach",
    "Tassaft",
    "Zeralda",
    "Mohammedia",
    "Ain Benian",
    "Baraki",
    "Hussein Dey",
    "Baba Hassen"
  ],
  Annaba: ["Annaba Centre", "Seraidi", "El Bouni"],
  Batna: ["Batna Centre", "T'Kout", "N'Gaous"],
  Bejaia: ["Bejaia Centre", "Tichy", "Akbou", "Ait Smail"],
  Biskra: ["Biskra Centre", "Laalia", "El Kantara"],
  Blida: ["Blida Centre", "Bouinan", "Ouled Yaich"],
  Bouira: ["Bouira Centre", "Djebahia", "Ain Turk"],
  Constantine: [
    "Les Combattants",
    "Ali Mendjeli",
    "El Khroub",
    "El-Mataria",
    "Centre Ville",
    "Oued Zenati"
  ],
  Djelfa: ["Djelfa Centre", "Hassi Bahbah", "Messaad"],
  Guelma: ["Guelma Centre", "Hammam Debagh", "Oued Zenati"],
  Jijel: ["Jijel Centre", "El Aouana", "Taher"],
  Laghouat: ["Laghouat Centre", "Hassi R'Mel", "Ksar El Hirane"],
  Mascara: ["Mascara Centre", "Sig", "Hammam Bou Hadjar"],
  Medea: ["Medea Centre", "Ouamri", "Boughzoul"],
  Mostaganem: ["Mostaganem Centre", "Sidi Ali", "Ain Tedles"],
  Oran: ["Oran Centre", "Es Senia", "Bir El Djir", "Ain El Turk", "Gdyel", "Arzew"],
  Ouargla: ["Ouargla Centre", "Hassi Messaoud", "Rouissat"],
  Relizane: ["Relizane Centre", "Oued Rhiou"],
  Setif: ["Setif Centre", "Ain Arnat", "El Eulma"],
  Skikda: ["Skikda Centre", "Collo", "Ben Azzouz"],
  Tebessa: ["Tebessa Centre", "Bir El Ater"],
  Tiaret: ["Tiaret Centre", "Frenda"],
  "Tizi Ouzou": ["Tizi Ouzou Centre", "Riviera", "Azzefoun"],
  Tlemcen: ["Tlemcen Centre", "Bab El Assa", "Remchi"]
};

export function getBureausForWilaya(wilaya: string) {
  return BUREAUS_BY_WILAYA[wilaya] ?? [];
}
