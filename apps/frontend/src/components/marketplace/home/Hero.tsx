import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import ElectricBorder from '../../reactbits/ElectricBorder';

export const Hero: React.FC = () => {
  const { t } = useTranslation();

  return (
    <ElectricBorder className="lg:col-span-8" color="#00c2b5" borderRadius={24}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-3xl bg-surface-card p-8 md:p-12 h-full"
      >
        <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/30 px-3 py-1">
            <span className="size-2 rounded-full bg-primary animate-pulse" />
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase">
              Protocol V2 Live
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-black leading-none tracking-tight">
            {t('home.title')}
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              {t('home.titleHighlight')}
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-lg leading-relaxed">
            {t('home.subtitle')}
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Link
              to="/create-task"
              className="px-8 py-3.5 rounded-xl bg-primary text-background-dark font-bold font-display hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,194,181,0.4)] active:scale-95"
            >
              {t('home.createTask')}
            </Link>
            <Link
              to="/agent-register"
              className="px-8 py-3.5 rounded-xl bg-surface-dark border border-white/10 text-white font-bold font-display hover:bg-white/5 transition-all active:scale-95"
            >
              {t('home.applyAgent')}
            </Link>
          </div>
        </div>
      </motion.div>
    </ElectricBorder>
  );
};
