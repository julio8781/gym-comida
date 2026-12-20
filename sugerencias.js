/* ============================================================
   PASTANAGA · módulo Sugerencias (botón 💡 arriba, en cada pestaña)
   Autónomo, como logros.js: se apoya en sb, uid, perfil, parejaPerfil,
   avisar() y esc() de app.js.

   - Cualquiera de los dos escribe una idea para mejorar la app.
   - Se guarda en pastanaga_sugerencias (sql/sugerencias.sql) y la
     ve el otro; al otro le llega un aviso al móvil.
   - Se pueden marcar como hechas ✓ y borrar las tuyas.
   Expone: sugBotonHTML()
============================================================ */
(function(){
  const TABLA = "pastanaga_sugerencias";

  window.sugBotonHTML = () =>
    `<button class="gear btn-sug" title="Sugerencias" aria-label="Sugerencias">💡</button>`;

  // Un solo escuchador para todas las pestañas: el botón se repinta en cada render()
  document.addEventListener("click", e => {
    if(e.target.closest(".btn-sug")) abrir();
  });

  const nombreDe = id =>
    id === uid ? "Tú" : (parejaPerfil && parejaPerfil.user_id === id ? (parejaPerfil.nombre || "Tu pareja") : "—");
  const fechaCorta = t =>
    new Date(t).toLocaleDateString("es-ES", {day:"numeric", month:"short"});

  async function cargar(){
    const {data, error} = await sb.from(TABLA).select().order("hecha").order("creado", {ascending:false});
    if(error) return {error};
    return {lista: data || []};
  }

  async function abrir(){
    const ov = document.createElement("div");
    ov.className = "overlay";
    ov.innerHTML = `
    <div class="sheet">
      <h2 style="margin-bottom:6px">Sugerencias 💡</h2>
      <p class="muted" style="margin-top:0">¿Algo que mejorar o que echas de menos en la app? Apúntalo aquí.</p>
      <textarea id="sug-txt" rows="3" maxlength="1000" placeholder="Ej.: que el descanso entre series sea de 90 seg"
        style="width:100%;box-sizing:border-box;margin-top:6px"></textarea>
      <div class="row" style="margin-top:10px">
        <button class="btn sm" id="sug-ok">Enviar</button>
        <button class="btn sec sm" id="sug-x">Cerrar</button>
      </div>
      <div id="sug-msg"></div>
      <div id="sug-lista" style="margin-top:14px"><p class="muted">Cargando…</p></div>
    </div>`;
    document.body.appendChild(ov);
    ov.onclick = e => { if(e.target === ov) ov.remove(); };
    ov.querySelector("#sug-x").onclick = () => ov.remove();
    ov.querySelector("#sug-ok").onclick = () => enviar(ov);
    pintarLista(ov);
  }

  async function pintarLista(ov){
    const caja = ov.querySelector("#sug-lista");
    const {lista, error} = await cargar();
    if(error){
      caja.innerHTML = `<div class="err">⚠ No se pueden cargar las sugerencias. ¿Está creada la tabla? (sql/sugerencias.sql)</div>`;
      return;
    }
    if(!lista.length){ caja.innerHTML = `<p class="muted">Aún no hay ninguna. ¡Estrena tú la lista!</p>`; return; }
    caja.innerHTML = lista.map(s => `
      <div style="display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-top:1px solid rgba(0,0,0,.08);${s.hecha ? "opacity:.55" : ""}">
        <button class="gear" data-hecha="${s.id}" title="${s.hecha ? "Marcar pendiente" : "Marcar hecha"}" style="font-size:20px">${s.hecha ? "✅" : "⬜"}</button>
        <div style="flex:1;min-width:0">
          <div style="word-break:break-word;${s.hecha ? "text-decoration:line-through" : ""}">${esc(s.texto)}</div>
          <div class="muted" style="font-size:12px;margin-top:2px">${esc(nombreDe(s.user_id))} · ${fechaCorta(s.creado)}</div>
        </div>
        ${s.user_id === uid ? `<button class="gear" data-borrar="${s.id}" title="Borrar" style="font-size:18px">🗑️</button>` : ""}
      </div>`).join("");
    caja.querySelectorAll("[data-hecha]").forEach(b => b.onclick = async () => {
      const s = lista.find(x => x.id == b.dataset.hecha);
      const {error} = await sb.from(TABLA).update({hecha: !s.hecha}).eq("id", s.id);
      if(error){ alert("Error: " + error.message); return; }
      pintarLista(ov);
    });
    caja.querySelectorAll("[data-borrar]").forEach(b => b.onclick = async () => {
      if(!confirm("¿Borrar esta sugerencia?")) return;
      const {error} = await sb.from(TABLA).delete().eq("id", b.dataset.borrar);
      if(error){ alert("Error: " + error.message); return; }
      pintarLista(ov);
    });
  }

  async function enviar(ov){
    const txt = ov.querySelector("#sug-txt");
    const texto = txt.value.trim();
    const msg = ov.querySelector("#sug-msg");
    if(!texto){ txt.focus(); return; }
    const b = ov.querySelector("#sug-ok");
    b.disabled = true; b.textContent = "Enviando…";
    const {error} = await sb.from(TABLA).insert({user_id: uid, texto});
    b.disabled = false; b.textContent = "Enviar";
    if(error){
      msg.innerHTML = `<div class="err">⚠ No se ha guardado: ${esc(error.message)}</div>`;
      return;
    }
    txt.value = "";
    msg.innerHTML = `<p class="muted" style="margin-top:8px">✓ ¡Apuntada! Gracias.</p>`;
    if(parejaPerfil) avisar(parejaPerfil.user_id, "💡 " + (perfil?.nombre || "Tu pareja") + " tiene una sugerencia", texto.slice(0, 120));
    pintarLista(ov);
  }
})();
