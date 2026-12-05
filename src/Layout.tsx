import { NuqsAdapter } from 'nuqs/adapters/react';
import Workspace from './App';
import { ModeToggle } from './components/ModeToggle';
import { ThemeProvider } from './contexts/ThemeProvider';
import './index.css';

export default function Layout() {
  return (
    <NuqsAdapter>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <Workspace headerActions={<ModeToggle />} />
      </ThemeProvider>
    </NuqsAdapter>
  );
}
