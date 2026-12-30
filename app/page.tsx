import Ball from '@/components/Ball';
import Dial from '@/components/Dial';
import Hero from '@/components/Hero';
import Intro from '@/components/Intro';
import Lyric from '@/components/Lyric';
import { Builds, Closing, Explore, Footer, Jobs, Papers, Tools } from '@/components/Sections';
import Wall from '@/components/Wall';
export default function Home() {
  return (<><Intro /><main><Hero /><Builds /><Lyric /><Wall /><Dial /><Tools /><Jobs /><Papers /><Explore /><Closing /><Ball /></main><Footer /></>);
}
