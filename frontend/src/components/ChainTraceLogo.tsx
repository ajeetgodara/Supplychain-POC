import { motion } from 'framer-motion';
import { Link2 } from 'lucide-react';

const ChainTraceLogo = () => (
    <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative group mx-auto"
    >
        <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
        <div className="relative flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-600 to-indigo-600 shadow-2xl shadow-blue-500/20">
            <Link2 className="h-12 w-12 text-white transform group-hover:rotate-12 transition-transform duration-500" />
        </div>
    </motion.div>
);

export default ChainTraceLogo;
