import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingCart, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import SearchDialog from '@/components/search/SearchDialog';

const MobileBottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useCart();
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let lastScroll = window.scrollY;
    const reveal = () => setVisible(true);
    const onScroll = () => {
      const next = window.scrollY;
      if (next < lastScroll) reveal();
      lastScroll = next;
    };
    window.addEventListener('pointerdown', reveal, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', reveal);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { icon: Home, label: 'Home', path: '/', action: () => navigate('/') },
    { icon: Search, label: 'Search', path: '', action: () => setSearchOpen(true) },
    { icon: ShoppingCart, label: 'Cart', path: '/cart', action: () => navigate('/cart'), badge: state.itemCount },
    { icon: User, label: 'Account', path: user ? '/my-orders' : '/auth', action: () => navigate(user ? '/my-orders' : '/auth') },
  ];

  return (
    <>
      <nav aria-label="Mobile navigation" aria-hidden={!visible} style={{ bottom: 'calc(12px + env(safe-area-inset-bottom))' }} className={`fixed left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-sm z-50 bg-card/95 backdrop-blur-xl border border-border rounded-full shadow-elevated md:hidden transition-all duration-300 motion-reduce:transition-none ${visible ? 'translate-y-0 opacity-100 visible' : 'translate-y-24 opacity-0 invisible pointer-events-none'}`}>
        <div className="flex items-center justify-around h-14 px-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              tabIndex={visible ? 0 : -1}
              className={`relative rounded-full flex flex-col items-center justify-center w-full h-full min-h-11 gap-0.5 transition-colors ${
                isActive(item.path) ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <div className="relative">
                <item.icon className="w-5 h-5" />
                {item.badge ? (
                  <span className="absolute -top-1.5 -right-2.5 w-4 h-4 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
};

export default MobileBottomNav;
