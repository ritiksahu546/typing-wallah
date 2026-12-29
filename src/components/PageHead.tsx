import React from 'react';
import { ActivePage, ExamId } from '../types';

/* Prototype page-head (TypingWallah-Global-Frontend.html h()):
   breadcrumb Home / crumb, bada H1, muted desc — har inner page par same. */
interface PageHeadProps {
  title: string;
  desc: React.ReactNode;
  crumb?: string;
  onNavigate?: (page: ActivePage, examId?: ExamId) => void;
}

export const PageHead: React.FC<PageHeadProps> = ({ title, desc, crumb, onNavigate }) => (
  <div className="tw-page-head">
    <div className="tw-crumb">
      {onNavigate ? (
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
        >
          Home
        </a>
      ) : (
        <span>Home</span>
      )}{' '}
      / {crumb || title}
    </div>
    <h1>{title}</h1>
    <p>{desc}</p>
  </div>
);
