import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './BackToTop.css';

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 350);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return visible ? (
    <button className="ms-back-to-top" type="button" aria-label="Povratak na vrh stranice" title="Na vrh"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      ↑
    </button>
  ) : null;
}
