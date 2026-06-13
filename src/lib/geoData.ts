export interface CountryData {
  name: string;
  capital: string;
  population: string;
  area: string;
  languages: string;
  coords: [number, number]; // lat, lng
  flag: string;
  region: string;
  gdp?: string;
  techLevel?: number; // 1-10
  henobuildScore?: number; // 1-100
  subdivisions?: Subdivision[];
}

export interface Subdivision {
  name: string;
  capital: string;
  population: string;
  area: string;
  coords: [number, number];
}

export interface DRCProvince {
  id: number;
  name: string;
  capital: string;
  population: string;
  area: string;
  coords: [number, number];
  economicActivities: string[];
  infrastructure: number; // 1-10
  techAdoption: number; // 1-10
  developmentPotential: number; // 1-10
  henobuildScore: number; // 1-100
}

export const drcProvinces: DRCProvince[] = [
  { id: 1, name: "Kinshasa", capital: "Kinshasa", population: "17,071,000", area: "9,965", coords: [-4.4419, 15.2663], economicActivities: ["Commerce", "Administration", "Services", "Technology"], infrastructure: 6, techAdoption: 7, developmentPotential: 9, henobuildScore: 92 },
  { id: 2, name: "Kongo Central", capital: "Matadi", population: "5,575,000", area: "53,920", coords: [-5.8667, 13.5000], economicActivities: ["Agriculture", "Port Operations", "Fishing"], infrastructure: 4, techAdoption: 3, developmentPotential: 7, henobuildScore: 68 },
  { id: 3, name: "Kwango", capital: "Kenge", population: "2,149,000", area: "89,974", coords: [-6.0833, 17.4167], economicActivities: ["Agriculture", "Diamond Mining"], infrastructure: 2, techAdoption: 2, developmentPotential: 5, henobuildScore: 45 },
  { id: 4, name: "Kwilu", capital: "Bandundu", population: "5,490,000", area: "78,219", coords: [-3.3833, 17.6833], economicActivities: ["Agriculture", "Fishing", "Trade"], infrastructure: 3, techAdoption: 2, developmentPotential: 5, henobuildScore: 48 },
  { id: 5, name: "Mai-Ndombe", capital: "Inongo", population: "1,796,000", area: "127,599", coords: [-1.9167, 18.2667], economicActivities: ["Fishing", "Agriculture", "Forestry"], infrastructure: 2, techAdoption: 1, developmentPotential: 4, henobuildScore: 35 },
  { id: 6, name: "Équateur", capital: "Mbandaka", population: "1,626,000", area: "103,902", coords: [0.0500, 18.2500], economicActivities: ["Forestry", "Agriculture", "Fishing"], infrastructure: 2, techAdoption: 2, developmentPotential: 5, henobuildScore: 40 },
  { id: 7, name: "Mongala", capital: "Lisala", population: "1,686,000", area: "58,764", coords: [2.1833, 21.5167], economicActivities: ["Agriculture", "Forestry"], infrastructure: 2, techAdoption: 1, developmentPotential: 4, henobuildScore: 38 },
  { id: 8, name: "Nord-Ubangi", capital: "Gbadolite", population: "1,108,000", area: "56,644", coords: [4.2833, 20.9833], economicActivities: ["Agriculture", "Diamond Mining"], infrastructure: 2, techAdoption: 1, developmentPotential: 4, henobuildScore: 36 },
  { id: 9, name: "Sud-Ubangi", capital: "Gemena", population: "2,469,000", area: "51,648", coords: [3.2500, 19.7500], economicActivities: ["Agriculture", "Coffee", "Palm Oil"], infrastructure: 2, techAdoption: 2, developmentPotential: 4, henobuildScore: 39 },
  { id: 10, name: "Tshuapa", capital: "Boende", population: "1,294,000", area: "132,954", coords: [-0.2167, 21.8833], economicActivities: ["Forestry", "Agriculture", "Diamond Mining"], infrastructure: 1, techAdoption: 1, developmentPotential: 4, henobuildScore: 33 },
  { id: 11, name: "Tshopo", capital: "Kisangani", population: "2,353,000", area: "199,567", coords: [0.5167, 25.2000], economicActivities: ["Forestry", "Agriculture", "Gold Mining"], infrastructure: 3, techAdoption: 3, developmentPotential: 6, henobuildScore: 52 },
  { id: 12, name: "Bas-Uele", capital: "Buta", population: "894,000", area: "148,331", coords: [2.7833, 24.7500], economicActivities: ["Agriculture", "Gold Mining", "Forestry"], infrastructure: 1, techAdoption: 1, developmentPotential: 3, henobuildScore: 30 },
  { id: 13, name: "Haut-Uele", capital: "Isiro", population: "1,589,000", area: "89,683", coords: [3.5000, 27.5000], economicActivities: ["Gold Mining", "Agriculture", "Coffee"], infrastructure: 2, techAdoption: 1, developmentPotential: 4, henobuildScore: 37 },
  { id: 14, name: "Ituri", capital: "Bunia", population: "3,650,000", area: "65,658", coords: [1.5667, 30.2500], economicActivities: ["Gold Mining", "Agriculture", "Forestry"], infrastructure: 2, techAdoption: 2, developmentPotential: 5, henobuildScore: 42 },
  { id: 15, name: "Nord-Kivu", capital: "Goma", population: "6,655,000", area: "59,483", coords: [-1.6833, 29.2333], economicActivities: ["Mining", "Agriculture", "Trade"], infrastructure: 4, techAdoption: 5, developmentPotential: 7, henobuildScore: 65 },
  { id: 16, name: "Sud-Kivu", capital: "Bukavu", population: "6,437,000", area: "65,070", coords: [-2.5000, 28.8500], economicActivities: ["Mining", "Agriculture", "Fishing"], infrastructure: 3, techAdoption: 4, developmentPotential: 6, henobuildScore: 58 },
  { id: 17, name: "Maniema", capital: "Kindu", population: "2,049,000", area: "132,520", coords: [-2.9500, 25.9167], economicActivities: ["Mining", "Agriculture", "Forestry"], infrastructure: 2, techAdoption: 2, developmentPotential: 5, henobuildScore: 43 },
  { id: 18, name: "Tanganyika", capital: "Kalemie", population: "2,614,000", area: "134,920", coords: [-6.0000, 29.1833], economicActivities: ["Fishing", "Mining", "Agriculture"], infrastructure: 2, techAdoption: 2, developmentPotential: 5, henobuildScore: 44 },
  { id: 19, name: "Haut-Lomami", capital: "Kamina", population: "2,529,000", area: "108,204", coords: [-7.0000, 27.0000], economicActivities: ["Agriculture", "Mining", "Livestock"], infrastructure: 2, techAdoption: 2, developmentPotential: 5, henobuildScore: 41 },
  { id: 20, name: "Lualaba", capital: "Kolwezi", population: "2,483,000", area: "121,308", coords: [-10.7167, 25.4667], economicActivities: ["Cobalt Mining", "Copper Mining", "Industry"], infrastructure: 4, techAdoption: 4, developmentPotential: 8, henobuildScore: 72 },
  { id: 21, name: "Haut-Katanga", capital: "Lubumbashi", population: "4,617,000", area: "132,485", coords: [-11.6600, 27.4800], economicActivities: ["Copper Mining", "Cobalt Mining", "Industry", "Commerce"], infrastructure: 5, techAdoption: 5, developmentPotential: 8, henobuildScore: 78 },
  { id: 22, name: "Sankuru", capital: "Lusambo", population: "1,413,000", area: "104,493", coords: [-3.5000, 23.5000], economicActivities: ["Agriculture", "Diamond Mining", "Forestry"], infrastructure: 2, techAdoption: 1, developmentPotential: 4, henobuildScore: 36 },
  { id: 23, name: "Lomami", capital: "Kabinda", population: "2,037,000", area: "56,426", coords: [-5.0000, 24.5000], economicActivities: ["Agriculture", "Diamond Mining"], infrastructure: 2, techAdoption: 2, developmentPotential: 4, henobuildScore: 40 },
  { id: 24, name: "Kasaï", capital: "Luebo", population: "2,144,000", area: "95,631", coords: [-5.4167, 21.4167], economicActivities: ["Diamond Mining", "Agriculture"], infrastructure: 2, techAdoption: 2, developmentPotential: 5, henobuildScore: 44 },
  { id: 25, name: "Kasaï Central", capital: "Kananga", population: "3,317,000", area: "59,892", coords: [-5.8950, 22.4167], economicActivities: ["Diamond Mining", "Agriculture", "Trade"], infrastructure: 3, techAdoption: 3, developmentPotential: 6, henobuildScore: 55 },
  { id: 26, name: "Kasaï Oriental", capital: "Mbuji-Mayi", population: "3,425,000", area: "9,481", coords: [-6.1333, 23.6000], economicActivities: ["Diamond Mining", "Agriculture", "Commerce"], infrastructure: 3, techAdoption: 3, developmentPotential: 6, henobuildScore: 57 },
];

// African countries data
export const africanCountries: CountryData[] = [
  { name: "Democratic Republic of Congo", capital: "Kinshasa", population: "105M", area: "2,344,858 km²", languages: "French, Lingala, Swahili, Kikongo, Tshiluba", coords: [-4.0383, 21.7587], flag: "🇨🇩", region: "Central Africa", gdp: "$55B", techLevel: 3, henobuildScore: 85 },
  { name: "Republic of Congo", capital: "Brazzaville", population: "5.8M", area: "342,000 km²", languages: "French", coords: [-0.2280, 15.8277], flag: "🇨🇬", region: "Central Africa", gdp: "$13B", techLevel: 3, henobuildScore: 45 },
  { name: "Angola", capital: "Luanda", population: "35M", area: "1,246,700 km²", languages: "Portuguese", coords: [-11.2027, 17.8739], flag: "🇦🇴", region: "Southern Africa", gdp: "$107B", techLevel: 4, henobuildScore: 58 },
  { name: "Nigeria", capital: "Abuja", population: "223M", area: "923,768 km²", languages: "English", coords: [9.0820, 8.6753], flag: "🇳🇬", region: "West Africa", gdp: "$477B", techLevel: 5, henobuildScore: 75 },
  { name: "South Africa", capital: "Pretoria", population: "62M", area: "1,221,037 km²", languages: "English, Zulu, Xhosa, Afrikaans", coords: [-30.5595, 22.9375], flag: "🇿🇦", region: "Southern Africa", gdp: "$405B", techLevel: 7, henobuildScore: 72 },
  { name: "Kenya", capital: "Nairobi", population: "55M", area: "580,367 km²", languages: "English, Swahili", coords: [-0.0236, 37.9062], flag: "🇰🇪", region: "East Africa", gdp: "$113B", techLevel: 6, henobuildScore: 70 },
  { name: "Ethiopia", capital: "Addis Ababa", population: "126M", area: "1,104,300 km²", languages: "Amharic", coords: [9.1450, 40.4897], flag: "🇪🇹", region: "East Africa", gdp: "$126B", techLevel: 4, henobuildScore: 60 },
  { name: "Egypt", capital: "Cairo", population: "104M", area: "1,002,450 km²", languages: "Arabic", coords: [26.8206, 30.8025], flag: "🇪🇬", region: "North Africa", gdp: "$476B", techLevel: 5, henobuildScore: 55 },
  { name: "Tanzania", capital: "Dodoma", population: "65M", area: "945,087 km²", languages: "Swahili, English", coords: [-6.3690, 34.8888], flag: "🇹🇿", region: "East Africa", gdp: "$67B", techLevel: 4, henobuildScore: 55 },
  { name: "Ghana", capital: "Accra", population: "33M", area: "238,535 km²", languages: "English", coords: [7.9465, -1.0232], flag: "🇬🇭", region: "West Africa", gdp: "$73B", techLevel: 5, henobuildScore: 65 },
  { name: "Cameroon", capital: "Yaoundé", population: "28M", area: "475,442 km²", languages: "French, English", coords: [7.3697, 12.3547], flag: "🇨🇲", region: "Central Africa", gdp: "$45B", techLevel: 4, henobuildScore: 52 },
  { name: "Senegal", capital: "Dakar", population: "18M", area: "196,722 km²", languages: "French", coords: [14.4974, -14.4524], flag: "🇸🇳", region: "West Africa", gdp: "$27B", techLevel: 4, henobuildScore: 50 },
  { name: "Rwanda", capital: "Kigali", population: "14M", area: "26,338 km²", languages: "Kinyarwanda, English, French", coords: [-1.9403, 29.8739], flag: "🇷🇼", region: "East Africa", gdp: "$13B", techLevel: 7, henobuildScore: 78 },
  { name: "Uganda", capital: "Kampala", population: "48M", area: "241,038 km²", languages: "English, Swahili", coords: [1.3733, 32.2903], flag: "🇺🇬", region: "East Africa", gdp: "$40B", techLevel: 4, henobuildScore: 55 },
  { name: "Morocco", capital: "Rabat", population: "37M", area: "446,550 km²", languages: "Arabic, French", coords: [31.7917, -7.0926], flag: "🇲🇦", region: "North Africa", gdp: "$132B", techLevel: 6, henobuildScore: 58 },
  { name: "Mozambique", capital: "Maputo", population: "33M", area: "801,590 km²", languages: "Portuguese", coords: [-18.6657, 35.5296], flag: "🇲🇿", region: "Southern Africa", gdp: "$16B", techLevel: 3, henobuildScore: 42 },
  { name: "Madagascar", capital: "Antananarivo", population: "30M", area: "587,041 km²", languages: "Malagasy, French", coords: [-18.7669, 46.8691], flag: "🇲🇬", region: "East Africa", gdp: "$14B", techLevel: 3, henobuildScore: 40 },
  { name: "Ivory Coast", capital: "Yamoussoukro", population: "28M", area: "322,463 km²", languages: "French", coords: [7.5399, -5.5471], flag: "🇨🇮", region: "West Africa", gdp: "$70B", techLevel: 4, henobuildScore: 52 },
  { name: "Zambia", capital: "Lusaka", population: "20M", area: "752,612 km²", languages: "English", coords: [-13.1339, 27.8493], flag: "🇿🇲", region: "Southern Africa", gdp: "$29B", techLevel: 4, henobuildScore: 50 },
  { name: "Zimbabwe", capital: "Harare", population: "16M", area: "390,757 km²", languages: "English, Shona, Ndebele", coords: [-19.0154, 29.1549], flag: "🇿🇼", region: "Southern Africa", gdp: "$21B", techLevel: 3, henobuildScore: 42 },
];

// Major world countries
export const worldCountries: CountryData[] = [
  ...africanCountries,
  { name: "United States", capital: "Washington D.C.", population: "331M", area: "9,833,520 km²", languages: "English", coords: [37.0902, -95.7129], flag: "🇺🇸", region: "North America", gdp: "$25.5T", techLevel: 10, henobuildScore: 40 },
  { name: "China", capital: "Beijing", population: "1.4B", area: "9,596,960 km²", languages: "Mandarin", coords: [35.8617, 104.1954], flag: "🇨🇳", region: "Asia", gdp: "$18T", techLevel: 9, henobuildScore: 35 },
  { name: "India", capital: "New Delhi", population: "1.4B", area: "3,287,263 km²", languages: "Hindi, English", coords: [20.5937, 78.9629], flag: "🇮🇳", region: "Asia", gdp: "$3.7T", techLevel: 7, henobuildScore: 50 },
  { name: "Germany", capital: "Berlin", population: "84M", area: "357,022 km²", languages: "German", coords: [51.1657, 10.4515], flag: "🇩🇪", region: "Europe", gdp: "$4.2T", techLevel: 9, henobuildScore: 35 },
  { name: "France", capital: "Paris", population: "68M", area: "551,695 km²", languages: "French", coords: [46.2276, 2.2137], flag: "🇫🇷", region: "Europe", gdp: "$2.8T", techLevel: 8, henobuildScore: 38 },
  { name: "United Kingdom", capital: "London", population: "67M", area: "242,495 km²", languages: "English", coords: [55.3781, -3.4360], flag: "🇬🇧", region: "Europe", gdp: "$3.1T", techLevel: 9, henobuildScore: 35 },
  { name: "Japan", capital: "Tokyo", population: "125M", area: "377,975 km²", languages: "Japanese", coords: [36.2048, 138.2529], flag: "🇯🇵", region: "Asia", gdp: "$4.2T", techLevel: 10, henobuildScore: 30 },
  { name: "Brazil", capital: "Brasília", population: "215M", area: "8,515,767 km²", languages: "Portuguese", coords: [-14.2350, -51.9253], flag: "🇧🇷", region: "South America", gdp: "$1.9T", techLevel: 6, henobuildScore: 45 },
  { name: "Canada", capital: "Ottawa", population: "39M", area: "9,984,670 km²", languages: "English, French", coords: [56.1304, -106.3468], flag: "🇨🇦", region: "North America", gdp: "$2.1T", techLevel: 9, henobuildScore: 35 },
  { name: "Australia", capital: "Canberra", population: "26M", area: "7,692,024 km²", languages: "English", coords: [-25.2744, 133.7751], flag: "🇦🇺", region: "Oceania", gdp: "$1.7T", techLevel: 9, henobuildScore: 32 },
  { name: "Russia", capital: "Moscow", population: "144M", area: "17,098,242 km²", languages: "Russian", coords: [61.5240, 105.3188], flag: "🇷🇺", region: "Europe/Asia", gdp: "$1.8T", techLevel: 7, henobuildScore: 30 },
  { name: "South Korea", capital: "Seoul", population: "52M", area: "100,210 km²", languages: "Korean", coords: [35.9078, 127.7669], flag: "🇰🇷", region: "Asia", gdp: "$1.8T", techLevel: 10, henobuildScore: 32 },
  { name: "Saudi Arabia", capital: "Riyadh", population: "36M", area: "2,149,690 km²", languages: "Arabic", coords: [23.8859, 45.0792], flag: "🇸🇦", region: "Middle East", gdp: "$1.1T", techLevel: 7, henobuildScore: 45 },
  { name: "UAE", capital: "Abu Dhabi", population: "10M", area: "83,600 km²", languages: "Arabic", coords: [23.4241, 53.8478], flag: "🇦🇪", region: "Middle East", gdp: "$507B", techLevel: 9, henobuildScore: 48 },
  { name: "Singapore", capital: "Singapore", population: "5.9M", area: "728 km²", languages: "English, Mandarin, Malay, Tamil", coords: [1.3521, 103.8198], flag: "🇸🇬", region: "Asia", gdp: "$397B", techLevel: 10, henobuildScore: 35 },
];

export const competencyData = [
  { name: "Artificial Intelligence", level: 98, color: "#00f5ff" },
  { name: "Automation Systems", level: 97, color: "#8b5cf6" },
  { name: "Hardware Engineering", level: 95, color: "#10b981" },
  { name: "Industrial Solutions", level: 96, color: "#00f5ff" },
  { name: "Web Ecosystems", level: 99, color: "#8b5cf6" },
  { name: "Mobile Development", level: 98, color: "#10b981" },
  { name: "Desktop Engineering", level: 97, color: "#00f5ff" },
  { name: "Cloud Infrastructure", level: 94, color: "#8b5cf6" },
  { name: "Cybersecurity", level: 93, color: "#10b981" },
  { name: "IoT Systems", level: 96, color: "#00f5ff" },
];

// Network nodes for global presence visualization
export const networkNodes = [
  { name: "Kinshasa Hub", coords: [-4.4419, 15.2663], type: "active" as const, score: 92 },
  { name: "Lubumbashi Hub", coords: [-11.6600, 27.4800], type: "active" as const, score: 78 },
  { name: "Nairobi Hub", coords: [-1.2921, 36.8219], type: "expanding" as const, score: 70 },
  { name: "Lagos Hub", coords: [6.5244, 3.3792], type: "expanding" as const, score: 75 },
  { name: "Johannesburg Hub", coords: [-26.2041, 28.0473], type: "expanding" as const, score: 72 },
  { name: "Kigali Hub", coords: [-1.9403, 29.8739], type: "expanding" as const, score: 78 },
  { name: "Cairo Hub", coords: [30.0444, 31.2357], type: "target" as const, score: 55 },
  { name: "Dubai Hub", coords: [25.2048, 55.2708], type: "target" as const, score: 48 },
  { name: "Paris Hub", coords: [48.8566, 2.3522], type: "target" as const, score: 38 },
  { name: "Shanghai Hub", coords: [31.2304, 121.4737], type: "target" as const, score: 35 },
  { name: "São Paulo Hub", coords: [-23.5505, -46.6333], type: "target" as const, score: 45 },
  { name: "Goma Hub", coords: [-1.6833, 29.2333], type: "active" as const, score: 65 },
  { name: "Kolwezi Hub", coords: [-10.7167, 25.4667], type: "active" as const, score: 72 },
  { name: "Kananga Hub", coords: [-5.8950, 22.4167], type: "active" as const, score: 55 },
  { name: "Kisangani Hub", coords: [0.5167, 25.2000], type: "active" as const, score: 52 },
];
