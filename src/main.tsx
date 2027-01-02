import { NuqsAdapter } from 'nuqs/adapters/react-router/v8';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { appPath } from './lib/native';
import { Layout } from './components/Layout';
import { StoreProvider } from './store';
import { dir, lang, t } from './i18n';
import './index.css';

document.documentElement.lang = lang === 'ar' ? 'ar-EG' : 'en';
document.documentElement.dir = dir;
document.title = t('app.name');

createRoot(document.getElementById('root')!).render(
  <StoreProvider>
    <BrowserRouter basename={appPath}>
      <NuqsAdapter>
        <Layout />
      </NuqsAdapter>
    </BrowserRouter>
  </StoreProvider>,
);
