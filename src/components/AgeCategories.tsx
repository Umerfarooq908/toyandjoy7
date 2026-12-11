import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ageGroups } from '@/data/catalog';
import { useProducts } from '@/hooks/useCatalog';

const ageImages: Record<string, string> = {
  '0-2': `${import.meta.env.BASE_URL}products/baby-jhula-main.jpg`,
  '3-5': `${import.meta.env.BASE_URL}products/giraffe-table-main.jpg`,
  '6-8': `${import.meta.env.BASE_URL}products/sup-main.jpg`,
  '9-12': `${import.meta.env.BASE_URL}products/blast-main.jpg`,
  '13-15': `${import.meta.env.BASE_URL}products/combat-drone-main.jpg`,
};

const ageBgs: Record<string, string> = {
  '0-2': 'bg-pink-400/15',
  '3-5': 'bg-sunshine-500/15',
  '6-8': 'bg-sky-400/15',
  '9-12': 'bg-grass-500/15',
  '13-15': 'bg-lavender-300/40',
};

const ageSubs: Record<string, string> = {
  '0-2': 'Baby Toys',
  '3-5': 'Early Learning',
  '6-8': 'Creative Play',
  '9-12': 'Games & Adventures',
  '13-15': 'Hobbies & Challenges',
};

export default function AgeCategories() {
  const { products } = useProducts({ limit: 100 });

  // Only show age groups that have at least one product.
  const visibleAgeGroups = ageGroups.filter((age) =>
    products.some((p) => p.age_group === age.value),
  );

  return (
    <section id="age" className="bg-cream-100 py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="font-heading text-3xl font-bold text-navy-600 sm:text-4xl">
            Perfect Toys for Every Age!
          </h2>
          <p className="mt-3 text-navy-400">Find age-appropriate toys for every stage of childhood.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {visibleAgeGroups.map((age) => (
            <Link
              key={age.value}
              to={`/shop?age=${age.value}`}
              className={`group overflow-hidden rounded-3xl ${ageBgs[age.value]} p-4 text-center transition hover:-translate-y-1 hover:shadow-card`}
            >
              <div className="mx-auto mb-3 h-28 w-28 overflow-hidden rounded-2xl bg-white shadow-soft transition group-hover:scale-105">
                <img src={ageImages[age.value]} alt={age.label} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <p className="font-heading text-lg font-bold text-navy-600">{age.label}</p>
              <p className="text-xs text-navy-400">{ageSubs[age.value]}</p>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-navy-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-navy-500">
                Shop This Age <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
