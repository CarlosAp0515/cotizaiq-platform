import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ComparadorPage } from './features/comparador/ComparadorPage';
import { HistorialPage } from './features/historial/HistorialPage';
import { ListaPage } from './features/lista/ListaPage';
import { PreferenciasPage } from './features/preferencias/PreferenciasPage';
import { RecorridoPage } from './features/recorrido/RecorridoPage';
import { DemoProvider } from './services/demoContext';
import { ListaProvider } from './services/listaContext';
import { PreferenciasProvider } from './services/preferenciasContext';

export function App() {
  return (
    <DemoProvider>
      <ListaProvider>
        <PreferenciasProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route
                  path="/"
                  element={<Navigate to="/comparador" replace />}
                />
                <Route path="/lista" element={<ListaPage />} />
                <Route path="/preferencias" element={<PreferenciasPage />} />
                <Route path="/comparador" element={<ComparadorPage />} />
                <Route path="/recorrido" element={<RecorridoPage />} />
                <Route path="/historial" element={<HistorialPage />} />
                <Route
                  path="*"
                  element={<Navigate to="/comparador" replace />}
                />
              </Route>
            </Routes>
          </BrowserRouter>
        </PreferenciasProvider>
      </ListaProvider>
    </DemoProvider>
  );
}

export default App;
