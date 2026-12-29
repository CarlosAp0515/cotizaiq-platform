import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ComparadorPage } from './features/comparador/ComparadorPage';
import { HistorialPage } from './features/historial/HistorialPage';
import { ListaPage } from './features/lista/ListaPage';
import { PreferenciasPlaceholderPage } from './features/preferencias/PreferenciasPlaceholderPage';
import { RecorridoPage } from './features/recorrido/RecorridoPage';
import { DemoProvider } from './services/demoContext';
import { ListaProvider } from './services/listaContext';

export function App() {
  return (
    <DemoProvider>
      <ListaProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/comparador" replace />} />
              <Route path="/lista" element={<ListaPage />} />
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
      </ListaProvider>
    </DemoProvider>
  );
}

export default App;
