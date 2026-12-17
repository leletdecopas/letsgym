/* ============================================
   HISTORY - Historico de treinos
   ============================================ */

const History = {
    pendingDeleteId: null,
    pendingClearMode: null,
    pendingRestoreId: null,
    pendingDateId: null,

    init() {
        document.getElementById('history-filter-workout').addEventListener('change', () => {
            this.render();
        });

        document.getElementById('btn-clear-history').addEventListener('click', () => {
            this.requestClearAll();
        });

        document.getElementById('btn-cancel-history-confirm').addEventListener('click', () => {
            this.hideConfirmModal();
        });
        document.getElementById('btn-confirm-history-delete').addEventListener('click', () => {
            this.confirmDelete();
        });
        document.getElementById('history-confirm-modal').addEventListener('click', (e) => {
            if (e.target.id === 'history-confirm-modal') this.hideConfirmModal();
        });

        document.getElementById('btn-cancel-restore').addEventListener('click', () => {
            this.hideRestoreModal();
        });
        document.getElementById('btn-confirm-restore').addEventListener('click', () => {
            this.confirmRestore();
        });
        document.getElementById('restore-modal').addEventListener('click', (e) => {
            if (e.target.id === 'restore-modal') this.hideRestoreModal();
        });

        document.getElementById('btn-close-history-date').addEventListener('click', () => this.hideDateModal());
        document.getElementById('btn-cancel-history-date').addEventListener('click', () => this.hideDateModal());
        document.getElementById('btn-save-history-date').addEventListener('click', () => this.saveDateEdit());
        document.getElementById('history-date-modal').addEventListener('click', (e) => {
            if (e.target.id === 'history-date-modal') this.hideDateModal();
        });
    },

    show() {
        this.populateFilter();
        this.render();
        App.showScreen('history');
    },

    populateFilter() {
        const select = document.getElementById('history-filter-workout');
        const workouts = Storage.getWorkouts();

        select.innerHTML = '<option value="all">Todos os treinos</option>';
        workouts.forEach(workout => {
            select.innerHTML += `<option value="${workout.id}">${workout.name}</option>`;
        });
    },

    render() {
        const container = document.getElementById('history-list');
        const emptyState = document.getElementById('history-empty');
        const filter = document.getElementById('history-filter-workout').value;

        const allHistory = [...Storage.getHistory()]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const prKeys = this.computePRKeys(allHistory);

        let history = allHistory;
        if (filter !== 'all') {
            history = allHistory.filter(entry => entry.workoutId === filter);
        }

        if (history.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('hidden');
            this.updateClearButton(0);
            return;
        }

        emptyState.classList.add('hidden');
        this.updateClearButton(history.length);

        const muscleNames = {
            chest: 'Peito',
            back: 'Costas',
            shoulders: 'Ombros',
            biceps: 'Biceps',
            triceps: 'Triceps',
            quadriceps: 'Quadriceps',
            hamstrings: 'Posterior',
            glutes: 'Gluteos',
            abs: 'Abdomen',
            calves: 'Panturrilha'
        };

        container.innerHTML = history.map(entry => {
            const date = new Date(entry.date);
            const dateStr = this.formatDate(date);
            const muscles = (entry.muscles || []).map(m => muscleNames[m] || m);

            return `
                <div class="history-item">
                    <div class="history-item-header">
                        <span class="history-item-workout">${entry.workoutName}</span>
                        <span class="history-item-date">${dateStr}</span>
                        <button class="btn-icon-sm history-date-btn" onclick="History.requestEditDate('${entry.id}')" title="Editar data deste treino">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                        </button>
                        <button class="btn-icon-sm history-restore-btn" onclick="History.requestRestore('${entry.id}')" title="Restaurar este treino">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="1 4 1 10 7 10"></polyline>
                                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
                            </svg>
                        </button>
                        <button class="btn-icon-sm btn-danger-sm history-delete-btn" onclick="History.requestDelete('${entry.id}')" title="Excluir registro">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                    ${muscles.length > 0 ? `
                        <div class="history-item-muscles">
                            ${muscles.map(m => `<span class="history-muscle-tag">${m}</span>`).join('')}
                        </div>
                    ` : ''}
                    <div class="history-exercises">
                        ${(entry.exercises || []).map(ex => {
                            const isPR = prKeys.has((entry.id || '') + ':' + ex.name);
                            return `
                            <div class="history-exercise-row ${isPR ? 'is-pr' : ''}">
                                <span class="history-exercise-name">
                                    ${isPR ? `
                                        <span class="pr-trophy pr-trophy-sm" title="Recorde pessoal nesta sessao">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"></path>
                                                <path d="M17 5h2a2 2 0 0 1 0 4h-2M7 5H5a2 2 0 0 0 0 4h2"></path>
                                            </svg>
                                        </span>
                                    ` : ''}
                                    ${ex.name}
                                </span>
                                <span class="history-exercise-weight">${this.formatSetInfo(ex)}</span>
                            </div>
                        `;
                        }).join('')}
                    </div>
                </div>
            `;
        }).join('');
    },

    getFilteredHistory() {
        const filter = document.getElementById('history-filter-workout').value;
        const allHistory = Storage.getHistory();
        if (filter === 'all') return allHistory;
        return allHistory.filter(entry => entry.workoutId === filter);
    },

    updateClearButton(count) {
        const btn = document.getElementById('btn-clear-history');
        if (!btn) return;
        btn.classList.toggle('hidden', count <= 0);
    },

    requestDelete(id) {
        this.pendingDeleteId = id;
        this.pendingClearMode = null;
        document.getElementById('history-confirm-title').textContent = 'Excluir registro?';
        document.getElementById('history-confirm-message').textContent = 'Esta acao nao pode ser desfeita.';
        document.getElementById('history-confirm-modal').classList.add('active');
    },

    requestRestore(id) {
        const entry = Storage.getHistory().find(e => e.id === id);
        if (!entry) return;
        this.pendingRestoreId = id;

        const date = this.formatDate(new Date(entry.date));
        document.getElementById('restore-modal-message').textContent =
            `${entry.workoutName} de ${date}. Onde voce deseja restaurar?`;

        const select = document.getElementById('restore-dest');
        select.innerHTML = '<option value="new">Criar novo treino (nao altera nada)</option>';
        Storage.getActiveProgramWorkouts().forEach(w => {
            select.innerHTML += `<option value="${w.id}">Substituir exercicios de ${w.name}</option>`;
        });

        document.getElementById('restore-modal').classList.add('active');
    },

    hideRestoreModal() {
        document.getElementById('restore-modal').classList.remove('active');
        this.pendingRestoreId = null;
    },

    confirmRestore() {
        if (!this.pendingRestoreId) {
            this.hideRestoreModal();
            return;
        }
        const entryId = this.pendingRestoreId;
        const dest = document.getElementById('restore-dest').value;
        this.hideRestoreModal();
        Workout.restoreFromHistory(entryId, dest);
    },

    /* ----------------------------------------
       Editar data de um registro
       ---------------------------------------- */

    requestEditDate(id) {
        const entry = Storage.getHistory().find(e => e.id === id);
        if (!entry) return;

        this.pendingDateId = id;
        document.getElementById('history-date-workout').textContent = entry.workoutName || 'Treino';

        const input = document.getElementById('history-date-input');
        input.value = Storage.toDateTimeLocal(new Date(entry.date));
        input.max = Storage.toDateTimeLocal(new Date());

        document.getElementById('history-date-modal').classList.add('active');
    },

    hideDateModal() {
        document.getElementById('history-date-modal').classList.remove('active');
        this.pendingDateId = null;
    },

    saveDateEdit() {
        if (!this.pendingDateId) {
            this.hideDateModal();
            return;
        }

        const input = document.getElementById('history-date-input');
        const parsed = Storage.parseDateTimeLocal(input.value);
        if (!parsed) {
            App.showToast('Data invalida');
            return;
        }
        if (parsed.getTime() > Date.now() + 60000) {
            App.showToast('A data nao pode estar no futuro');
            return;
        }

        Storage.updateHistoryEntryDate(this.pendingDateId, parsed);
        this.hideDateModal();
        this.render();
        App.updateBodyMap();
        App.showToast('Data do treino atualizada');
    },

    requestClearAll() {
        const filtered = this.getFilteredHistory();
        if (filtered.length === 0) return;

        const filter = document.getElementById('history-filter-workout').value;
        this.pendingDeleteId = null;
        this.pendingClearMode = filter === 'all' ? 'all' : 'filtered';

        document.getElementById('history-confirm-title').textContent = 'Limpar historico?';
        document.getElementById('history-confirm-message').textContent = filter === 'all'
            ? `Excluir todo o historico (${filtered.length} registro${filtered.length > 1 ? 's' : ''})? Esta acao nao pode ser desfeita.`
            : `Excluir os ${filtered.length} registro${filtered.length > 1 ? 's' : ''} deste filtro? Esta acao nao pode ser desfeita.`;
        document.getElementById('history-confirm-modal').classList.add('active');
    },

    hideConfirmModal() {
        document.getElementById('history-confirm-modal').classList.remove('active');
        this.pendingDeleteId = null;
        this.pendingClearMode = null;
    },

    confirmDelete() {
        if (this.pendingDeleteId) {
            Storage.deleteHistoryEntry(this.pendingDeleteId);
            this.hideConfirmModal();
            this.render();
            App.showToast('Registro excluido');
            App.updateBodyMap();
            return;
        }

        if (this.pendingClearMode === 'all') {
            Storage.clearHistory();
            this.hideConfirmModal();
            this.render();
            App.showToast('Historico limpo');
            App.updateBodyMap();
            return;
        }

        if (this.pendingClearMode === 'filtered') {
            const toRemove = new Set(this.getFilteredHistory().map(e => e.id));
            const remaining = Storage.getHistory().filter(entry => !toRemove.has(entry.id));
            Storage.set(Storage.KEYS.HISTORY, remaining);
            this.hideConfirmModal();
            this.render();
            App.showToast('Historico filtrado limpo');
            App.updateBodyMap();
            return;
        }

        this.hideConfirmModal();
    },

    computePRKeys(history) {
        const keys = new Set();
        const bests = {};
        const sorted = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));

        sorted.forEach(entry => {
            (entry.exercises || []).forEach(ex => {
                const max = Storage.getExerciseMaxWeight(ex, true);
                if (max <= 0) return;
                const nameKey = Storage.nameKey(ex.name);
                const prev = bests[nameKey] || 0;
                const entryKey = (entry.id || '') + ':' + ex.name;
                if (max > prev) bests[nameKey] = max;
                if (prev > 0 && max > prev) {
                    keys.add(entryKey);
                }
            });
        });

        return keys;
    },

    formatSetInfo(ex) {
        if (Array.isArray(ex.sets)) {
            const total = ex.sets.length;
            const reps = ex.sets[0] && ex.sets[0].targetReps != null ? ex.sets[0].targetReps : '-';
            const weights = ex.sets.map(s => s.weight).filter(w => w != null);
            if (weights.length === 0) return `${total}x${reps}`;
            const minW = Math.min(...weights);
            const maxW = Math.max(...weights);
            const weightStr = minW === maxW ? minW : `${minW}-${maxW}`;
            return `${total}x${reps} - ${weightStr}kg`;
        }
        // Legacy format
        if (typeof ex.sets === 'number') {
            const reps = ex.reps != null ? ex.reps : 12;
            const weight = ex.weight != null ? ex.weight : 0;
            return `${ex.sets}x${reps} - ${weight}kg`;
        }
        return '';
    },

    formatDate(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    }
};
