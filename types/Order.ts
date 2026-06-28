export interface Order {
    id: string;
    status: string;
    payment_method: string;
    total_order: number;
    created_at: string;
}

export interface OrderItem {
    id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    product: { name: string; images: string[] | null };
}

export interface OrderDetail {
    id: string;
    status: string;
    payment_method: string;
    total_products: number;
    total_freight: number;
    total_order: number;
    billing_address: Record<string, string>;
    delivery_address: Record<string, string>;
    created_at: string;
    order_items: OrderItem[];
}


