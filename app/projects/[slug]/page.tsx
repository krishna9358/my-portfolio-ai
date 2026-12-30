import { caseBy, cases } from '@/content/cases';
import CaseStudy, { caseMeta } from '@/components/Case';
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => cases.filter((c) => c.area === 'projects').map((c) => ({ slug: c.slug }));
export const generateMetadata = async ({ params }: P) => caseMeta(caseBy((await params).slug));
export default async function Page({ params }: P) { return <CaseStudy c={caseBy((await params).slug)} />; }
