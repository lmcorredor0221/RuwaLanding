/* ==========================================================================
   Ruwa Studio — Interacción mínima y accesible (WCAG 2.2 AA)
   1. Navegación móvil accesible (aria-expanded, Escape, foco)
   2. Ejemplos de práctica guiada y respuesta directa
   3. Mapa de aprendizaje
   ========================================================================== */
// Antes del primer dibujo reservar la altura del menú compacto y del caso inicial.
// Si el script no carga, el HTML muestra todos los enlaces y los cuatro casos.
document.documentElement.classList.add("nav-ready");
// Este script se carga en el encabezado. Al terminar de analizar el HTML ya
// podemos activar el mapa, aunque la matriz siga esperando su módulo.
document.addEventListener("readystatechange", () => {
  "use strict";
  if (document.readyState !== "interactive") return;

  // Eventos locales. Únicamente etiquetas fijas, sin URL, campos ni almacenamiento.
  function metric(name, location = "contenido") {
    document.dispatchEvent(new CustomEvent("ruwa:metric", { detail: { name, location } }));
  }
  if (document.querySelector("article.reading")) metric("article_open");
  if (document.getElementById("piloto")) metric("pilot_view");
  document.addEventListener("click", event => {
    if (!event.target.closest('a[href$="solicitar-demo.html"], a[href="#solicitud"]')) return;
    metric("demo_click", event.target.closest("#experiencia") ? "experiencia" :
      event.target.closest(".site-header") ? "cabecera" :
      event.target.closest(".site-footer") ? "pie" : "contenido");
  });
  const request = document.querySelector("[data-demo-form]");
  request?.addEventListener("input", () => metric("form_start"), { once: true });
  request?.addEventListener("ruwa:form-error", () => metric("form_error"));

  // 1. Menú móvil accesible
  const toggleBtn = document.querySelector("[data-menu-toggle]");
  const nav = document.getElementById("navegacion-principal");

  if (toggleBtn && nav) {
    const closeMenu = () => {
      nav.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
    };

    toggleBtn.addEventListener("click", () => {
      const expanded = toggleBtn.getAttribute("aria-expanded") === "true";
      nav.classList.toggle("is-open", !expanded);
      toggleBtn.setAttribute("aria-expanded", String(!expanded));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        toggleBtn.focus();
      }
    });

    // Cuando Tab o un toque salen del menú, no cubrir el control de destino.
    function closeOutside(event) {
      if (nav.classList.contains("is-open") &&
          !nav.contains(event.target) && !toggleBtn.contains(event.target)) closeMenu();
    }
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("click", closeOutside);
    window.matchMedia("(max-width: 1120px)").addEventListener("change", closeMenu);

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // 2. Chat interactivo y animado de Daniela en el Hero (3 frentes: Matemáticas, Física, Lectura)
  const demoRoot = document.querySelector("[data-socratic-demo]");
  if (demoRoot) {
    demoRoot.classList.add("chat-ready");
    const scenarios = {
      matematicas: {
        daniela: {
          messages: [
            {
              role: "student",
              sender: "Estudiante",
              text: "Hice 3x − 4 = 18 para resolver 3(x − 4) = 18 y no me da exacto. ¿Cuál es la respuesta?"
            },
            {
              role: "daniela",
              sender: "Daniela · Pista socrática",
              text: "Detengámonos en el −4. Al multiplicar 3 por (x − 4), ¿el 3 multiplica solo a la x o también al −4? Reescribe ese primer paso."
            },
            {
              role: "student",
              sender: "Estudiante",
              text: "Ah, también al −4: queda 3x − 12 = 18. Entonces 3x = 30 y x = 10."
            },
            {
              role: "daniela",
              sender: "Daniela · Confirmación",
              text: "Exacto. Corregiste tú mismo la propiedad distributiva y llegaste a x = 10."
            }
          ],
          note: "<strong>Para el docente</strong> · Corrigió la distribución con una pista. ¿Podrá aplicarla en otra expresión?"
        },
        generic: {
          messages: [
            {
              role: "student",
              sender: "Estudiante",
              text: "Hice 3x − 4 = 18 para resolver 3(x − 4) = 18 y no me da exacto. ¿Cuál es la respuesta?"
            },
            {
              role: "generic",
              sender: "Respuesta directa",
              text: "La respuesta es x = 10. Paso 1: 3x − 12 = 18. Paso 2: 3x = 30. Paso 3: x = 10."
            }
          ],
          note: "<strong>Para el docente</strong> · Con el resultado a la vista, aún falta observar cómo distribuiría el factor."
        }
      },
      fisica: {
        daniela: {
          messages: [
            {
              role: "student",
              sender: "Estudiante",
              text: "Un carro frena de 20 m/s a 0 en 4 s. ¿La aceleración es 5 o −5 m/s²? Dime cuál marco."
            },
            {
              role: "daniela",
              sender: "Daniela · Pista socrática",
              text: "La magnitud (5 m/s²) está bien. Antes del signo: el carro avanza pero pierde velocidad. ¿Qué signo da velocidad final menos inicial?"
            },
            {
              role: "student",
              sender: "Estudiante",
              text: "0 − 20 es −20, dividido en 4 da −5 m/s² porque está frenando."
            },
            {
              role: "daniela",
              sender: "Daniela · Confirmación",
              text: "Correcto. Conectaste el signo negativo con el frenado en lugar de adivinar la opción."
            }
          ],
          note: "<strong>Para el docente</strong> · Revisó el signo con ayuda. Pídale explicar otro cambio de velocidad."
        },
        generic: {
          messages: [
            {
              role: "student",
              sender: "Estudiante",
              text: "Un carro frena de 20 m/s a 0 en 4 s. ¿La aceleración es 5 o −5 m/s²? Dime cuál marco."
            },
            {
              role: "generic",
              sender: "Respuesta directa",
              text: "Marca −5 m/s². Fórmula: a = (0 − 20) / 4 = −5 m/s²."
            }
          ],
          note: "<strong>Para el docente</strong> · Hay un resultado. ¿Cómo eligió el signo de la aceleración?"
        }
      },
      lectura: {
        daniela: {
          messages: [
            {
              role: "student",
              sender: "Estudiante",
              text: "No encuentro la tesis del ensayo sobre energía solar. ¿Me haces el resumen para entregar hoy?"
            },
            {
              role: "daniela",
              sender: "Daniela · Pista socrática",
              text: "En vez de resumirlo por ti, lee el último párrafo de la introducción: ¿qué postura defiende el autor frente a los costos de transición?"
            },
            {
              role: "student",
              sender: "Estudiante",
              text: "Dice que aunque la instalación inicial es alta, la energía solar reduce costos a mediano plazo."
            },
            {
              role: "daniela",
              sender: "Daniela · Confirmación",
              text: "Esa es la tesis. Ahora escríbela con tus palabras y busca dos argumentos del texto que la respalden."
            }
          ],
          note: "<strong>Para el docente</strong> · Identificó una tesis con apoyo. Pruebe ahora con un párrafo distinto."
        },
        generic: {
          messages: [
            {
              role: "student",
              sender: "Estudiante",
              text: "No encuentro la tesis del ensayo sobre energía solar. ¿Me haces el resumen para entregar hoy?"
            },
            {
              role: "generic",
              sender: "Respuesta directa",
              text: "Aquí tienes el resumen listo para entregar: El ensayo sostiene que la energía solar es viable gracias a la caída de costos de almacenamiento..."
            }
          ],
          note: "<strong>Para el docente</strong> · Pídale justificar la tesis con una frase del texto."
        }
      }
    };

    let currentSubject = "matematicas";
    let currentMode = "daniela";
    let activeTimers = [];

    const threadEl = demoRoot.querySelector("[data-chat-thread]");
    const typingEl = demoRoot.querySelector("[data-chat-typing]");
    const typingLabelEl = demoRoot.querySelector("[data-typing-label]");
    const noteEl = demoRoot.querySelector("[data-chat-note]");
    const replayBtn = demoRoot.querySelector("[data-chat-replay]");
    const subjectBtns = demoRoot.querySelectorAll("[data-subject]");
    const modeTabs = demoRoot.querySelectorAll("[data-mode]");

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const clearTimers = () => {
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeTimers = [];
    };

    const createBubble = (msg) => {
      const wrap = document.createElement("div");
      wrap.className = "chat-msg chat-msg-" + msg.role;
      const sender = document.createElement("span");
      sender.className = "chat-sender";
      sender.textContent = msg.sender;
      const body = document.createElement("p");
      body.textContent = msg.text;
      wrap.appendChild(sender);
      wrap.appendChild(body);
      return wrap;
    };

    const playConversation = (animate = true) => {
      replayBtn.textContent = animate && !prefersReduced ? "Mostrar todo" : "Repetir chat ↻";
      clearTimers();
      const payload = scenarios[currentSubject][currentMode];
      const isGeneric = currentMode === "generic";

      subjectBtns.forEach((btn) => {
        btn.setAttribute(
          "aria-pressed",
          String(btn.getAttribute("data-subject") === currentSubject)
        );
      });

      modeTabs.forEach((tab) => {
        tab.setAttribute(
          "aria-pressed",
          String(tab.getAttribute("data-mode") === currentMode)
        );
      });

      threadEl.innerHTML = "";
      noteEl.innerHTML = payload.note;
      noteEl.classList.toggle("is-generic", isGeneric);

      if (prefersReduced || !animate) {
        typingEl.hidden = true;
        noteEl.classList.remove("is-hidden-note");
        payload.messages.forEach((msg) => {
          const el = createBubble(msg);
          el.classList.add("is-visible");
          threadEl.appendChild(el);
        });
        return;
      }

      noteEl.classList.add("is-hidden-note");
      typingEl.hidden = true;

      let elapsed = 0;
      payload.messages.forEach((msg, index) => {
        const showTypingBefore = index > 0;
        if (showTypingBefore) {
          const typingStart = elapsed;
          activeTimers.push(
            window.setTimeout(() => {
              typingLabelEl.textContent =
                msg.role === "student"
                  ? "Estudiante responde"
                  : msg.role === "generic"
                    ? "Preparando respuesta"
                    : "Daniela formula una pista";
              typingEl.hidden = false;
            }, typingStart)
          );
          elapsed += msg.role === "generic" ? 420 : 720;
        }

        const msgTime = elapsed;
        activeTimers.push(
          window.setTimeout(() => {
            typingEl.hidden = true;
            const el = createBubble(msg);
            threadEl.appendChild(el);
            window.requestAnimationFrame(() => {
              el.classList.add("is-visible");
            });
          }, msgTime)
        );

        elapsed += index === 0 ? 450 : 780;
      });

      activeTimers.push(
        window.setTimeout(() => {
          typingEl.hidden = true;
          replayBtn.textContent = "Repetir chat ↻";
          noteEl.classList.remove("is-hidden-note");
        }, elapsed - 260)
      );
    };

    subjectBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentSubject = btn.getAttribute("data-subject");
        playConversation();
      });
    });

    modeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        currentMode = tab.getAttribute("data-mode");
        playConversation();
      });
    });

    if (replayBtn) {
      replayBtn.addEventListener("click", () => playConversation(!noteEl.classList.contains("is-hidden-note")));
    }

    playConversation(false);
  }

  // 3. Casos independientes del mapa. Sin JavaScript se leen los cuatro.
  const map = document.querySelector("[data-learning-map]");
  if (map) {
    const controls = map.querySelector("[data-choices]");
    const buttons = controls.querySelectorAll("button");
    const cases = map.querySelectorAll("[data-case]");
    const select = (key) => {
      cases.forEach(item => { item.hidden = item.id !== key; });
      buttons.forEach(button => {
        button.setAttribute("aria-pressed", String(button.getAttribute("aria-controls") === key));
      });
    };
    buttons.forEach(button => {
      button.addEventListener("click", () => {
        const changed = button.getAttribute("aria-pressed") !== "true";
        select(button.getAttribute("aria-controls"));
        metric("product_example");
        if (changed) map.dispatchEvent(new Event("ruwa:map-change"));
      });
    });
    select(buttons[0].getAttribute("aria-controls"));
    map.classList.add("map-ready");
  }

  // 4. Micro-interacción sobria: dibujo del recorrido cian al entrar en viewport + botón repetir
  const pathStage = document.querySelector("[data-reveal-path]");
  if (pathStage) {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const replayBtn = pathStage.querySelector("[data-replay-path]");

    if (!prefersReduced && "IntersectionObserver" in window) {
      document.documentElement.classList.add("js-path-ready");
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              pathStage.classList.add("is-inview");
              observer.unobserve(pathStage);
            }
          });
        },
        { threshold: 0.25 }
      );
      observer.observe(pathStage);

      if (replayBtn) {
        replayBtn.addEventListener("click", () => {
          pathStage.classList.remove("is-inview");
          void pathStage.offsetWidth;
          window.requestAnimationFrame(() => {
            pathStage.classList.add("is-inview");
          });
        });
      }
    } else {
      pathStage.classList.add("is-inview");
      if (replayBtn) {
        replayBtn.hidden = true;
      }
    }
  }
});
