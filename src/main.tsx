import { render } from 'preact';
import { App } from './app';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Registro automático del Service Worker para funcionamiento 100% offline
registerSW({ immediate: true });

render(<App />, document.getElementById('app')!);
