import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const QuickAccess: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Link
        to="/finance"
        className="group p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 hover:border-primary/40 transition-all"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="size-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">
              savings
            </span>
          </div>
          <div>
            <h3 className="font-bold">{t('quickAccess.aaveFinance')}</h3>
            <p className="text-[10px] text-gray-500">{t('quickAccess.aaveDesc')}</p>
          </div>
        </div>
        <p className="text-sm text-gray-400">
          {t('quickAccess.aaveContent')}
        </p>
        <div className="mt-4 flex items-center gap-1 text-primary text-xs font-bold group-hover:gap-2 transition-all">
          {t('quickAccess.viewNow')}{' '}
          <span className="material-symbols-outlined text-sm">
            arrow_forward
          </span>
        </div>
      </Link>

      <Link
        to="/governance"
        className="group p-6 rounded-2xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20 hover:border-accent/40 transition-all"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="size-12 rounded-xl bg-accent/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-accent">
              how_to_vote
            </span>
          </div>
          <div>
            <h3 className="font-bold">{t('quickAccess.daoGovernance')}</h3>
            <p className="text-[10px] text-gray-500">{t('quickAccess.daoDesc')}</p>
          </div>
        </div>
        <p className="text-sm text-gray-400">
          {t('quickAccess.daoContent')}
        </p>
        <div className="mt-4 flex items-center gap-1 text-accent text-xs font-bold group-hover:gap-2 transition-all">
          {t('quickAccess.viewProposals')}{' '}
          <span className="material-symbols-outlined text-sm">
            arrow_forward
          </span>
        </div>
      </Link>

      <Link
        to="/agent-register"
        className="group p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-transparent border border-blue-500/20 hover:border-blue-500/40 transition-all"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="size-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <span className="material-symbols-outlined text-blue-400">
              person_add
            </span>
          </div>
          <div>
            <h3 className="font-bold">{t('quickAccess.becomeAgent')}</h3>
            <p className="text-[10px] text-gray-500">{t('quickAccess.agentDesc')}</p>
          </div>
        </div>
        <p className="text-sm text-gray-400">
          {t('quickAccess.agentContent')}
        </p>
        <div className="mt-4 flex items-center gap-1 text-blue-400 text-xs font-bold group-hover:gap-2 transition-all">
          {t('quickAccess.registerNow')}{' '}
          <span className="material-symbols-outlined text-sm">
            arrow_forward
          </span>
        </div>
      </Link>
    </section>
  );
};
