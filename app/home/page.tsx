
import { createClient } from '@/lib/server';
import Link from 'next/link';

// Relação de tipo para os produtos do banco de dados
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
}

export default async function HomePage() {
  const supabase = createClient();

  // Busca os produtos direto do Supabase no lado do servidor
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false }) // Traz os mais recentes primeiro
    .limit(8); // Limita a 8 produtos na vitrine principal

  if (error) {
    console.error('Erro ao carregar produtos:', error);
  }

  return (
    <main style={{ backgroundColor: '#121212', color: '#fff', minHeight: '100vh' }}>
      {/* Banner Principal */}
      <section style={{ textAlign: 'center', padding: '5rem 2rem', backgroundColor: '#1e1e1e' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#f59e0b' }}>Potiguar Energia Solar V2</h1>
        <p style={{ fontSize: '1.25rem', color: '#ccc' }}>Encontre os melhores kits e componentes para o seu projeto fotovoltaico.</p>
      </section>

      {/* Seção de Produtos */}
      <section style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '2rem', borderBottom: '2rem solid #f59e0b', paddingBottom: '0.5rem' }}>
          Produtos em Destaque
        </h2>

        {(!products || products.length === 0) ? (
          <p style={{ color: '#aaa' }}>Nenhum produto em destaque no momento.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '2rem' }}>
            {products.map((product: Product) => (
              <div
                key={product.id}
                style={{ backgroundColor: '#1e1e1e', borderRadius: '8px', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid #333' }}
              >
                {/* Imagem do Produto */}
                <div style={{ height: '200px', backgroundColor: '#2a2a2a', borderRadius: '4px', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '4px' }} />
                  ) : (
                    <span>Sem imagem</span>
                  )}
                </div>

                {/* Informações */}
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#fff' }}>{product.name}</h3>
                <p style={{ fontSize: '0.875rem', color: '#aaa', marginBottom: '1rem', lineClamp: 2, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {product.description}
                </p>

                {/* Preço e Link */}
                <div style={{ marginTop: 'auto' }}>
                  <span style={{ display: 'block', fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b', marginBottom: '1rem' }}>
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                  </span>

                  <Link
                    href={`/produto/${product.id}`}
                    style={{ display: 'block', textAlign: 'center', backgroundColor: '#f59e0b', color: '#121212', padding: '0.75rem', borderRadius: '4px', fontWeight: 'bold', textDecoration: 'none' }}
                  >
                    Ver Detalhes
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}