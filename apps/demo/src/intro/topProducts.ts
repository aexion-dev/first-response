import { getAnalytics, type Range, type Region } from '@/lib/analytics';

export type Product = { name: string; orders: number; revenue: number };

// Copied from pull request #1, which stays unmerged because it is the change under review.
const PRODUCTS = [
    { name: 'Everyday backpack', share: 0.13, price: 89 },
    { name: 'Rain jacket', share: 0.08, price: 128 },
    { name: 'Trail shoes', share: 0.07, price: 110 },
    { name: 'Water bottle', share: 0.17, price: 28 },
    { name: 'Wool socks', share: 0.2, price: 18 },
];

/** The five best-selling products for the generated orders, highest revenue first. */
export function getTopProducts(range: Range, region: Region): Product[] {
    const { orders: total } = getAnalytics(range, region).totals;
    return PRODUCTS.map(({ name, share, price }) => {
        const orders = Math.round(total * share);
        return { name, orders, revenue: orders * price };
    }).sort((a, b) => b.revenue - a.revenue);
}
