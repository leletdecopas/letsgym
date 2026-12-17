/* ============================================
   PROGRAM - Treinos Salvos (conjuntos de treinos)
   ============================================ */

const Program = {
    editingProgramId: null,
    pendingUseId: null,
    viewingProgramId: null,

    init() {
        document.getElementById('program-bar').addEventListener('click', () => {
            App.navigateToTab('saved');
        });

        document.getElementById('btn-new-program').addEventListener('click', () => {
            this.showProgramModal(null);
        });
        document.getElementById('btn-close-program').addEventListener('click', () => this.hideProgramModal());
        document.getElementById('btn-cancel-program').addEventListener('click', () => this.hideProgramModal());
        document.getElementById('btn-save-program').addEventListener('click', () => this.saveProgram());
        document.getElementById('btn-delete-program').addEventListener('click', () => this.requestDelete(this.editingProgramId));
        document.getElementById('program-modal').addEventListener('click', (e) => {
            if (e.target.id === 'program-modal') this.hideProgramModal();
        });

        document.getElementById('btn-cancel-use').addEventListener('click', () => this.hideUseModal());
        document.getElementById('btn-confirm-use').addEventListener('click', () => this.confirmUse());
        document.getElementById('use-program-modal').addEventListener('click', (e) => {
            if (e.target.id === 'use-program-modal') this.hideUseModal();
        });

        document.getElementById('btn-close-view').addEventListener('click', () => this.hideViewModal());
        document.getElementById('btn-close-view-footer').addEventListener('click', () => this.hideViewModal());
        document.getElementById('view-program-modal').addEventListener('click', (e) => {
            if (e.target.id === 'view-program-modal') this.hideViewModal();
        });
        document.getElementById('btn-use-from-view').addEventListener('click', () => {
            const id = this.viewingProgramId;
            this.hideViewModal();
            if (id) this.requestUse(id);
        });
    },

    show() {
        this.render();
        App.showScreen('saved');
    },

    render() {
        const container = document.getElementById('saved-list');
        const empty = document.getElementById('saved-empty');
        const programs = Storage.getPrograms();
        const activeId = Storage.getActiveProgram().id;

        if (programs.length === 0) {
            container.innerHTML = '';
            empty.classList.remove('hidden');
            return;
        }
        empty.classList.add('hidden');

        container.innerHTML = programs.map(program => {
            const workouts = Storage.getProgramWorkouts(program.id);
            const isActive = program.id === activeId;
            const chips = workouts.length > 0
                ? workouts.map(w => `<span class="saved-chip">${this.escapeHtml(w.name)}</span>`).join('')
                : '<span class="saved-chip saved-chip-empty">sem treinos</span>';

            return `
                <div class="saved-card${isActive ? ' is-active' : ''}" onclick="Program.viewProgram('${program.id}')">
                    <div class="saved-card-top">
                        <div class="saved-card-info">
                            <div class="saved-card-name">${this.escapeHtml(program.name)}</div>
                            ${program.note ? `<div class="saved-card-note">${this.escapeHtml(program.note)}</div>` : ''}
                        </div>
                        ${isActive ? '<span class="saved-badge">ATUAL</span>' : ''}
                    </div>
                    <div class="saved-card-chips">${chips}</div>
                    <div class="saved-card-meta">${workouts.length} treino${workouts.length !== 1 ? 's' : ''}</div>
                    <div class="saved-card-actions">
                        <button class="saved-action saved-action-use" onclick="event.stopPropagation(); Program.requestUse('${program.id}')" type="button">Usar</button>
                        <button class="saved-action" onclick="event.stopPropagation(); Program.showProgramModal('${program.id}')" title="Editar" type="button">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                        </button>
                        <button class="saved-action" onclick="event.stopPropagation(); Program.duplicate('${program.id}')" title="Duplicar" type="button">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                        <button class="saved-action saved-action-danger" onclick="event.stopPropagation(); Program.requestDelete('${program.id}')" title="Excluir" type="button">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    },

    /* ----------------------------------------
       Ver detalhes (exercicios e series)
       ---------------------------------------- */

    viewProgram(id) {
        const program = Storage.getPrograms().find(p => p.id === id);
        if (!program) return;
        this.viewingProgramId = id;

        document.getElementById('view-program-title').textContent = program.name;
        const noteEl = document.getElementById('view-program-note');
        noteEl.textContent = program.note || '';
        noteEl.classList.toggle('hidden', !program.note);

        const workouts = Storage.getProgramWorkouts(id);
        const body = document.getElementById('view-program-body');

        if (workouts.length === 0) {
            body.innerHTML = '<div class="view-empty">Este conjunto ainda nao tem treinos.</div>';
        } else {
            body.innerHTML = workouts.map(w => {
                const exercises = Storage.getExercises(w.id);
                const totalSets = exercises.reduce((sum, ex) => sum + ((ex.sets || []).length), 0);

                const exHtml = exercises.length > 0
                    ? exercises.map(ex => `
                        <div class="view-ex-row">
                            <span class="view-ex-name">${this.escapeHtml(ex.name)}</span>
                            <span class="view-ex-sets">${this.escapeHtml(this.formatSets(ex))}</span>
                            <button class="view-ex-guide" type="button" title="Como fazer" onclick="Guide.show(this.dataset.name)" data-name="${this.escapeHtml(ex.name)}">
                                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"></polygon>
                                </svg>
                            </button>
                        </div>`).join('')
                    : '<div class="view-ex-empty">Sem exercicios</div>';

                return `
                    <div class="view-day">
                        <div class="view-day-header">
                            <span class="view-day-name">${this.escapeHtml(w.name)}</span>
                            <span class="view-day-meta">${exercises.length} exercicio${exercises.length !== 1 ? 's' : ''} &middot; ${totalSets} serie${totalSets !== 1 ? 's' : ''}</span>
                        </div>
                        <div class="view-day-exercises">${exHtml}</div>
                    </div>`;
            }).join('');
        }

        document.getElementById('view-program-modal').classList.add('active');
    },

    hideViewModal() {
        document.getElementById('view-program-modal').classList.remove('active');
        this.viewingProgramId = null;
    },

    formatSets(ex) {
        const sets = Array.isArray(ex.sets) ? ex.sets : [];
        if (sets.length === 0) return '';

        const reps = sets.map(s => Number(s.targetReps));
        const loaded = sets.map(s => Number(s.weight) || 0).filter(w => w > 0);
        const allSame = arr => arr.every(v => v === arr[0]);

        const repsStr = allSame(reps) ? String(reps[0]) : reps.join('/');
        let weightStr = '';
        if (loaded.length) {
            const min = Math.min(...loaded);
            const max = Math.max(...loaded);
            weightStr = min === max ? ` @ ${min}kg` : ` @ ${min}-${max}kg`;
        }

        const special = [...new Set(sets.map(s => s.type || 'normal').filter(t => t !== 'normal'))];
        const typeLabels = { warmup: 'aquec.', failure: 'falha', dropset: 'drop' };
        const typeStr = special.length ? ` (${special.map(t => typeLabels[t] || t).join(', ')})` : '';

        return `${sets.length}x${repsStr}${weightStr}${typeStr}`;
    },

    /* ----------------------------------------
       Modal: novo / editar treino salvo
       ---------------------------------------- */

    showProgramModal(id) {
        this.editingProgramId = id || null;
        const title = document.getElementById('program-modal-title');
        const nameInput = document.getElementById('program-name');
        const noteInput = document.getElementById('program-note');
        const deleteBtn = document.getElementById('btn-delete-program');

        if (id) {
            const program = Storage.getPrograms().find(p => p.id === id);
            if (!program) return;
            title.textContent = 'Editar Treino Salvo';
            nameInput.value = program.name;
            noteInput.value = program.note || '';
            deleteBtn.classList.remove('hidden');
        } else {
            title.textContent = 'Novo Treino Salvo';
            nameInput.value = '';
            noteInput.value = '';
            deleteBtn.classList.add('hidden');
        }

        document.getElementById('program-modal').classList.add('active');
        nameInput.focus();
    },

    hideProgramModal() {
        document.getElementById('program-modal').classList.remove('active');
        this.editingProgramId = null;
    },

    saveProgram() {
        const name = document.getElementById('program-name').value.trim();
        const note = document.getElementById('program-note').value.trim();

        if (!name) {
            App.showToast('Digite o nome do treino salvo');
            return;
        }

        if (this.editingProgramId) {
            Storage.updateProgram(this.editingProgramId, { name, note });
            App.showToast('Treino salvo atualizado');
        } else {
            Storage.addProgram(name, note);
            App.showToast('Treino salvo criado e ativado');
        }

        this.hideProgramModal();
        this.render();
        App.renderWorkouts();
    },

    /* ----------------------------------------
       Excluir
       ---------------------------------------- */

    requestDelete(id) {
        if (!id) return;
        const programs = Storage.getPrograms();
        const program = programs.find(p => p.id === id);
        if (!program) return;

        if (programs.length <= 1) {
            App.showToast('Nao e possivel excluir o ultimo treino salvo');
            return;
        }

        const count = Storage.getProgramWorkouts(id).length;
        const msg = count > 0
            ? `Apagar "${program.name}" e seus ${count} treino${count !== 1 ? 's' : ''}? O historico sera mantido.`
            : `Apagar "${program.name}"? O historico sera mantido.`;
        if (!confirm(msg)) return;

        const wasActive = Storage.getActiveProgram().id === id;
        Storage.deleteProgram(id);
        this.hideProgramModal();
        this.render();
        if (wasActive) App.renderWorkouts();
        App.showToast('Treino salvo excluido');
    },

    /* ----------------------------------------
       Duplicar
       ---------------------------------------- */

    duplicate(id) {
        const copy = Storage.duplicateProgram(id);
        if (!copy) {
            App.showToast('Nao foi possivel duplicar');
            return;
        }
        this.render();
        App.showToast(`Copia criada: "${copy.name}"`);
    },

    /* ----------------------------------------
       Usar (ativar conjunto)
       ---------------------------------------- */

    requestUse(id) {
        const program = Storage.getPrograms().find(p => p.id === id);
        if (!program) return;

        this.pendingUseId = id;
        const workouts = Storage.getProgramWorkouts(id);
        const active = Storage.getActiveProgram();

        document.getElementById('use-program-name').textContent = program.name;

        const noteEl = document.getElementById('use-program-note');
        noteEl.textContent = program.note || '';
        noteEl.classList.toggle('hidden', !program.note);

        document.getElementById('use-program-count').textContent =
            `${workouts.length} treino${workouts.length !== 1 ? 's' : ''}`;

        document.getElementById('use-program-chips').innerHTML = workouts.length > 0
            ? workouts.map(w => `<span class="saved-chip">${this.escapeHtml(w.name)}</span>`).join('')
            : '<span class="saved-chip saved-chip-empty">sem treinos</span>';

        const hint = document.getElementById('use-program-hint');
        hint.textContent = (id === active.id)
            ? 'Este treino salvo ja esta ativo na tela inicial.'
            : 'Vai substituir os treinos exibidos na tela inicial. O conjunto atual continua salvo.';

        document.getElementById('use-program-modal').classList.add('active');
    },

    hideUseModal() {
        document.getElementById('use-program-modal').classList.remove('active');
        this.pendingUseId = null;
    },

    confirmUse() {
        const id = this.pendingUseId;
        this.hideUseModal();
        if (!id) return;

        const program = Storage.setActiveProgram(id);
        if (!program) return;

        App.navigateToTab('main');
        App.showToast(`Conjunto ativo: ${program.name}`);
    },

    escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
};
