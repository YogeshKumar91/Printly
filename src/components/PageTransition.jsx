import React from 'react';
import { useLocation } from 'react-router-dom';

export default function PageTransition({ children }) {
  const location = useLocation();
  const routeName = location.pathname.replaceAll('/', '-').replace(/^-/, '') || 'home';
  return <div className={`page-transition route-${routeName}`} key={location.pathname}>{children}</div>;
}
