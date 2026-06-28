import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export function createClient() {
    const cookieStore = cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
            cookies: {
                async getAll() {
                    const cookies = await cookieStore
                    return cookies.getAll();
                },
                async setAll(cookiesToSet) {
                    try {
                        const cookies = await cookieStore
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookies.set(name, value, options)
                        );
                    } catch {
                        // Tratamento caso seja chamado de dentro de um Server Component
                    }
                },
            },
        }
    );
}