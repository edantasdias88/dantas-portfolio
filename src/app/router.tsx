import { lazy } from 'react'
import { createBrowserRouter, Navigate, useLocation } from 'react-router'
import { caaCasePath, legacyCaaCasePath } from '@/data/caaRoutes'
import HomePage from '@/pages/Home'
import NotFoundPage from '@/pages/NotFound'
import { Layout } from './Layout'

const ProjectsPage = lazy(() => import('@/pages/Projects'))
const AboutPage = lazy(() => import('@/pages/About'))
const ContactPage = lazy(() => import('@/pages/Contact'))
const CVPage = lazy(() => import('@/pages/CV'))
const CaseStudyPage = lazy(() => import('@/pages/CaseStudy'))

function LegacyCaaRedirect() {
  const { search, hash } = useLocation()
  return <Navigate to={{ pathname: caaCasePath, search, hash }} replace />
}

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'projetos', element: <ProjectsPage /> },
        { path: 'sobre-mim', element: <AboutPage /> },
        { id: 'cv', path: 'cv', element: <CVPage /> },
        { path: 'contato', element: <ContactPage /> },
        { path: legacyCaaCasePath, element: <LegacyCaaRedirect /> },
        { path: 'case/:slug', element: <CaseStudyPage /> },
        { id: 'not-found', path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)
