# Portfolio · Alejandro Dávila Huerta

Portfolio personal: agentes de IA, automatizaciones y desarrollo web.

**Web:** https://davilax99.github.io/portfolio/

- Escena 3D con [three.js](https://threejs.org/) controlada por el scroll: el sistema de agentes de
  [Vitrina Digital](https://vitrina-agencia.vercel.app/) se monta en cuatro fases (captación, producción,
  orquestación y entrega).
- HTML, CSS y JavaScript sin frameworks ni paso de compilación. Scroll suave con
  [Lenis](https://github.com/darkroomengineering/lenis).
- Respeta `prefers-reduced-motion` y funciona sin WebGL (el contenido se lee igual).
- CV en PDF en [`cv/`](cv/Alejandro-Davila-Huerta-CV.pdf).

## Ejecutar en local

Cualquier servidor estático sirve, por ejemplo:

```
npx serve .
```

three.js y Lenis están incluidos en `vendor/` con sus licencias MIT.
