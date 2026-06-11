import React, { createContext, useContext, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { routeConfig } from './routes';

const PIIMaskingContext = createContext(null);

export function usePIIMasking() {
  const ctx = useContext(PIIMaskingContext);
  if (!ctx) {
    return { maskPII: (value) => value };
  }
  return ctx;
}

export default function App() {
  const maskPII = useCallback((value) => value, []);

  return (
    <PIIMaskingContext.Provider value={{ maskPII }}>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            {routeConfig.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                index={route.index}
                element={route.element}
              />
            ))}
          </Route>
        </Routes>
      </BrowserRouter>
    </PIIMaskingContext.Provider>
  );
}
