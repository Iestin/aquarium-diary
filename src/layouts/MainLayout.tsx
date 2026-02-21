import React from 'react';
import { useBreakpointValue } from '@chakra-ui/react';
import MobileNav from '../components/MobileNav';
import TopNav from '../components/TopNav';
import { useRouter } from 'next/router';

const MainLayout = ({ children }) => {
  const router = useRouter();
  const isMobile = useBreakpointValue({ base: true, md: false });

  return (
    <div>
      {isMobile ? (
        <MobileNav activePage={router.pathname} />
      ) : (
        <TopNav activePage={router.pathname} />
      )}
      <main>{children}</main>
    </div>
  );
};

export default MainLayout;