import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ComparadorPage } from './features/comparador/ComparadorPage';
import { HistorialPage } from './features/historial/HistorialPage';
import { ListaPlaceholderPage } from './features/lista/ListaPlaceholderPage';
import { PreferenciasPlaceholderPage } from './features/preferencias/PreferenciasPlaceholderPage';
import { RecorridoPage } from './features/recorrido/RecorridoPage';
import { DemoProvider } from './services/demoContext';

export function App() {
  return (
    <DemoProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/comparador" replace />} />
            <Route path="/lista" element={<ListaPlaceholderPage />} />
            <Route
              path="/preferencias"
              element={<PreferenciasPlaceholderPage />}
            />
            <Route path="/comparador" element={<ComparadorPage />} />
            <Route path="/recorrido" element={<RecorridoPage />} />
            <Route path="/historial" element={<HistorialPage />} />
            <Route path="*" element={<Navigate to="/comparador" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DemoProvider>
  );
}

export default App;
