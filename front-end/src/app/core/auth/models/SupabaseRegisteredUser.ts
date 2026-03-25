export interface SupabaseRegisteredUser {
    user_id: string;
    first_name: string;
    last_name: string;
    stripe_subscription_id?: string;
    stripe_customer_id: string;
    created_at: string;
}