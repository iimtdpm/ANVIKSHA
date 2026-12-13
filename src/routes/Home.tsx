import Field from './Field';
import { EvidenceCards } from '../components/landing/EvidenceCards';
import { FailureModes } from '../components/landing/FailureModes';
import { Workflow } from '../components/landing/Workflow';
import { KasautiSection } from '../components/landing/KasautiSection';
import { WhyTheName } from '../components/landing/WhyTheName';
import { ForFaculty } from '../components/landing/ForFaculty';

import { usePageTitle } from '../lib/usePageTitle';

export default function Home() {
  usePageTitle('');
  return (
    <>
      <Field />
      <EvidenceCards />
      <FailureModes />
      <Workflow />
      <KasautiSection />
      <WhyTheName />
      <ForFaculty />
    </>
  );
}
