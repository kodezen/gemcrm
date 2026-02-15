import React, { useEffect } from 'react';
import BackendDashboard from '@Containers/backendDashboard';
import { ChakraProvider } from "@chakra-ui/react";
import { Provider, useDispatch } from 'react-redux';
import { BrowserRouter as Router } from 'react-router-dom';
import { theme } from "@Utils/theme";
import { createRoot } from 'react-dom/client';
import store from '@Redux/store';
import { createPortal } from 'react-dom';
import '../assets/scss/backend.scss'
import AdminMenu from '@Containers/AdminMenu';


document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('gemcrm-wrap');
  if (container) {
    const root = createRoot(container);
    const menuPage = document.getElementById('toplevel_page_gemcrm');
    function MenuPortal({ children }) {
      menuPage.innerHTML = '';
      return createPortal(children, menuPage);
    }
    root.render(
      <Provider store={store}>
        <Router>
          <ChakraProvider value={theme}>
            <MenuPortal>
              <AdminMenu/>
            </MenuPortal>
            <BackendDashboard />
          </ChakraProvider>
        </Router>
      </Provider>
    );
  }
});

