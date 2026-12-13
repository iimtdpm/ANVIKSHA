import { useLocation } from 'react-router';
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
  const { hash } = useLocation();
  return (
    <>
      <Field />
      <details
        className="method container-content"
        open={['#failure-modes', '#evidence', '#workflow', '#kasauti'].includes(hash)}
      >
        <summary>How the lab works</summary>
        <EvidenceCards />
        <FailureModes />
        <Workflow />
        <KasautiSection />
        <WhyTheName />
        <ForFaculty />
      </details>
    </>
  );
}
