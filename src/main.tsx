import './styles/responsive-fixes.css';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/layout.css';
import './styles/migration.css';
createRoot(document.getElementById('root')!).render(<App/>);
