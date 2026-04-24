import { motion } from 'framer-motion';

const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export default function Card({ title, balance, icon }) {
  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -4, scale: 1.02 }}
      className="card bg-base-100 shadow-sm border border-base-200/60 overflow-hidden group relative z-0 hover:z-10 hover:shadow-lg transition-shadow duration-300"
    >
      <div className="card-body p-6 relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
        <div className="flex flex-row items-center gap-5 relative z-10">
          <div className="p-4 bg-primary/10 rounded-2xl text-primary shrink-0">
            {icon}
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-base-content/60 font-semibold uppercase tracking-wider mb-1">
              {title}
            </span>
            <span className="text-3xl font-extrabold tracking-tight">
              ${balance.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}