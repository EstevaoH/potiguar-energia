
import { createClient } from '@/lib/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');
    const next = searchParams.get('next') ?? '/';

    if (code) {
        const supabase = createClient();

        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // Encaminha o usuário para a página que definimos (redefinir-senha)
            return NextResponse.redirect(`${origin}${next}`);
        }
    }

    // Em caso de erro, joga para uma página de erro de login
    return NextResponse.redirect(`${origin}/login?error=InvalidToken`);
}