import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Link2 } from 'lucide-react';

const NavbarLogo = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleClick = () => {
        if (user) {
            navigate('/dashboard');
        } else {
            navigate('/');
        }
    };

    return (
        <div
            onClick={handleClick}
            className="flex items-center gap-3 cursor-pointer group"
        >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-xl shadow-blue-500/20 group-hover:shadow-blue-500/40 group-hover:scale-105 transition-all duration-300">
                <Link2 className="h-6 w-6 text-white transform group-hover:rotate-12 transition-transform" />
            </div>
            <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-white leading-none">
                    CHAIN<span className="text-blue-500 font-extralight tracking-widest">TRACE</span>
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-0.5 leading-none">
                    Supply Chain v1
                </span>
            </div>
        </div>
    );
};

export default NavbarLogo;
