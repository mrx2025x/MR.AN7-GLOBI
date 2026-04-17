export interface Property {
  id: string;
  type: 'villa' | 'apartment' | 'land' | 'house';
  price: string;
  location: string;
  country: string;
  beds?: number;
  baths?: number;
  area: number;
  image: string;
  featured: boolean;
}

export const properties: Property[] = [
  {
    id: '1', type: 'villa', price: '$2,500,000', location: 'Marbella, Spain',
    country: 'Spain', beds: 6, baths: 5, area: 450,
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
    featured: true,
  },
  {
    id: '2', type: 'apartment', price: '$850,000', location: 'Paris, France',
    country: 'France', beds: 3, baths: 2, area: 180,
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80',
    featured: true,
  },
  {
    id: '3', type: 'land', price: '$1,200,000', location: 'Sydney, Australia',
    country: 'Australia', area: 2000,
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80',
    featured: true,
  },
  {
    id: '4', type: 'villa', price: '$4,800,000', location: 'Dubai, UAE',
    country: 'UAE', beds: 8, baths: 7, area: 800,
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
    featured: true,
  },
  {
    id: '5', type: 'house', price: '$1,100,000', location: 'Toronto, Canada',
    country: 'Canada', beds: 4, baths: 3, area: 280,
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80',
    featured: true,
  },
  {
    id: '6', type: 'apartment', price: '$650,000', location: 'Berlin, Germany',
    country: 'Germany', beds: 2, baths: 1, area: 120,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
    featured: true,
  },
  {
    id: '7', type: 'villa', price: '$3,200,000', location: 'Tuscany, Italy',
    country: 'Italy', beds: 5, baths: 4, area: 520,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
    featured: false,
  },
  {
    id: '8', type: 'land', price: '$800,000', location: 'Moscow Region, Russia',
    country: 'Russia', area: 5000,
    image: 'https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800&q=80',
    featured: false,
  },
  {
    id: '9', type: 'house', price: '$950,000', location: 'London, UK',
    country: 'UK', beds: 3, baths: 2, area: 200,
    image: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800&q=80',
    featured: false,
  },
  {
    id: '10', type: 'villa', price: '$5,500,000', location: 'Santorini, Greece',
    country: 'Greece', beds: 7, baths: 6, area: 600,
    image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&q=80',
    featured: false,
  },
  {
    id: '11', type: 'apartment', price: '$1,400,000', location: 'New York, USA',
    country: 'USA', beds: 3, baths: 2, area: 150,
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
    featured: false,
  },
  {
    id: '12', type: 'land', price: '$2,000,000', location: 'Queensland, Australia',
    country: 'Australia', area: 10000,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    featured: false,
  },
];

export const countries = [
  { name: 'Spain', nameAr: 'إسبانيا', nameRu: 'Испания', nameDe: 'Spanien', image: 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=600&q=80', count: 45 },
  { name: 'France', nameAr: 'فرنسا', nameRu: 'Франция', nameDe: 'Frankreich', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80', count: 38 },
  { name: 'Italy', nameAr: 'إيطاليا', nameRu: 'Италия', nameDe: 'Italien', image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=600&q=80', count: 32 },
  { name: 'UAE', nameAr: 'الإمارات', nameRu: 'ОАЭ', nameDe: 'VAE', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80', count: 56 },
  { name: 'Canada', nameAr: 'كندا', nameRu: 'Канада', nameDe: 'Kanada', image: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?w=600&q=80', count: 28 },
  { name: 'Australia', nameAr: 'أستراليا', nameRu: 'Австралия', nameDe: 'Australien', image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&q=80', count: 22 },
  { name: 'Germany', nameAr: 'ألمانيا', nameRu: 'Германия', nameDe: 'Deutschland', image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=600&q=80', count: 35 },
  { name: 'Russia', nameAr: 'روسيا', nameRu: 'Россия', nameDe: 'Russland', image: 'https://images.unsplash.com/photo-1513326738677-b964603b136d?w=600&q=80', count: 19 },
  { name: 'UK', nameAr: 'بريطانيا', nameRu: 'Великобритания', nameDe: 'Großbritannien', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80', count: 41 },
  { name: 'Greece', nameAr: 'اليونان', nameRu: 'Греция', nameDe: 'Griechenland', image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&q=80', count: 15 },
  { name: 'USA', nameAr: 'أمريكا', nameRu: 'США', nameDe: 'USA', image: 'https://images.unsplash.com/photo-1485738422979-f5c462d49f04?w=600&q=80', count: 67 },
  { name: 'Turkey', nameAr: 'تركيا', nameRu: 'Турция', nameDe: 'Türkei', image: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=600&q=80', count: 30 },
];
