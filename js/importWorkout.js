/* ============================================
   IMPORTWORKOUT - Importar treinos por texto ou foto (OCR)
   ============================================ */

const ImportWorkout = {
    parsedBlocks: null,
    ocrBusy: false,
    tesseractPromise: null,

    init() {
        document.getElementById('btn-import-workout').addEventListener('click', () => {
            this.show();
        });
        document.getElementById('btn-close-import').addEventListener('click', () => {
            this.hide();
        });
        document.getElementById('btn-cancel-import').addEventListener('click', () => {
            this.hide();
        });
        document.getElementById('import-workout-modal').addEventListener('click', (e) => {
            if (e.target.id === 'import-workout-modal') this.hide();
        });
        document.getElementById('btn-import-parse').addEventListener('click', () => {
            this.parse();
        });
        document.getElementById('btn-import-back').addEventListener('click', () => {
            this.showStep('input');
        });
        document.getElementById('btn-import-confirm').addEventListener('click', () => {
            this.apply();
        });
        document.getElementById('import-photo').addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            e.target.value = '';
            if (file) this.handleFile(file);
        });
    },

    show() {
        this.parsedBlocks = null;
        this.showStep('input');
        this.setPhotoStatus('');
        document.getElementById('import-ocr-progress').classList.add('hidden');
        document.getElementById('import-workout-modal').classList.add('active');
    },

    hide() {
        if (this.ocrBusy) return;
        document.getElementById('import-workout-modal').classList.remove('active');
    },

    showStep(step) {
        const input = document.getElementById('import-step-input');
        const preview = document.getElementById('import-step-preview');
        const btnParse = document.getElementById('btn-import-parse');
        const btnBack = document.getElementById('btn-import-back');
        const btnConfirm = document.getElementById('btn-import-confirm');

        if (step === 'input') {
            input.classList.remove('hidden');
            preview.classList.add('hidden');
            btnParse.classList.remove('hidden');
            btnBack.classList.add('hidden');
            btnConfirm.classList.add('hidden');
        } else {
            input.classList.add('hidden');
            preview.classList.remove('hidden');
            btnParse.classList.add('hidden');
            btnBack.classList.remove('hidden');
            btnConfirm.classList.remove('hidden');
        }
    },

    /* ----------------------------------------
       OCR - Foto para texto (Tesseract.js)
       ---------------------------------------- */

    loadTesseract() {
        if (window.Tesseract) return Promise.resolve(window.Tesseract);
        if (this.tesseractPromise) return this.tesseractPromise;

        this.tesseractPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
            script.onload = () => {
                if (window.Tesseract) resolve(window.Tesseract);
                else reject(new Error('Tesseract indisponivel'));
            };
            script.onerror = () => {
                this.tesseractPromise = null;
                reject(new Error('Falha ao carregar OCR'));
            };
            document.head.appendChild(script);
        });

        return this.tesseractPromise;
    },

    setPhotoStatus(text) {
        const el = document.getElementById('import-photo-status');
        if (el) el.textContent = text || '';
    },

    setOcrProgress(percent, label) {
        const wrap = document.getElementById('import-ocr-progress');
        const fill = document.getElementById('import-ocr-progress-fill');
        const text = document.getElementById('import-ocr-progress-text');
        if (percent == null) {
            wrap.classList.add('hidden');
            return;
        }
        wrap.classList.remove('hidden');
        if (fill) fill.style.width = Math.max(0, Math.min(100, percent)) + '%';
        if (text) text.textContent = label || 'Lendo foto...';
    },

    async handleFile(file) {
        if (!file || this.ocrBusy) return;
        if (!/^image\//.test(file.type)) {
            App.showToast('Selecione um arquivo de imagem');
            return;
        }

        this.ocrBusy = true;
        this.setPhotoStatus('Carregando OCR...');
        this.setOcrProgress(0, 'Preparando OCR...');

        let worker = null;
        try {
            const T = await this.loadTesseract();
            this.setPhotoStatus('Preparando imagem...');
            const image = await this.preprocessImage(file);

            const statusLabels = {
                'loading tesseract core': 'Carregando motor...',
                'initializing tesseract': 'Iniciando...',
                'loading language traineddata': 'Carregando idioma...',
                'initializing api': 'Preparando...',
                'recognizing text': 'Lendo foto...'
            };

            worker = await T.createWorker('por+eng', 1, {
                logger: (m) => {
                    const label = statusLabels[m.status] || 'Lendo foto...';
                    if (m.status === 'recognizing text') {
                        this.setOcrProgress(Math.round(m.progress * 100), label + ' ' + Math.round(m.progress * 100) + '%');
                    } else {
                        this.setOcrProgress(null);
                        this.setPhotoStatus(label);
                    }
                }
            });

            const result = await worker.recognize(image);

            const text = ((result && result.data && result.data.text) || '').trim();
            this.setOcrProgress(null);

            if (!text) {
                this.setPhotoStatus('');
                App.showToast('Nao foi possivel ler a foto');
                return;
            }

            const ta = document.getElementById('import-text');
            ta.value = ta.value.trim() ? ta.value.replace(/\s*$/, '') + '\n\n' + text : text;
            this.setPhotoStatus('Texto lido! Revise e clique em Interpretar.');
        } catch (e) {
            this.setOcrProgress(null);
            this.setPhotoStatus('');
            App.showToast('OCR indisponivel (sem internet na 1a vez?). Cole o texto manualmente.');
        } finally {
            if (worker) {
                try { await worker.terminate(); } catch (err) { /* noop */ }
            }
            this.ocrBusy = false;
        }
    },

    preprocessImage(file) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                try {
                    const maxDim = 2200;
                    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                    const w = Math.max(1, Math.round(img.width * scale));
                    const h = Math.max(1, Math.round(img.height * scale));

                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    URL.revokeObjectURL(url);

                    const imageData = ctx.getImageData(0, 0, w, h);
                    const d = imageData.data;
                    const gray = new Uint8Array(w * h);
                    let min = 255;
                    let max = 0;

                    for (let i = 0, p = 0; p < gray.length; i += 4, p++) {
                        const g = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) | 0;
                        gray[p] = g;
                        if (g < min) min = g;
                        if (g > max) max = g;
                    }

                    const range = Math.max(1, max - min);
                    for (let p = 0, i = 0; p < gray.length; p++, i += 4) {
                        const v = Math.min(255, (((gray[p] - min) * 255) / range) | 0);
                        d[i] = d[i + 1] = d[i + 2] = v;
                    }
                    ctx.putImageData(imageData, 0, 0);
                    resolve(canvas);
                } catch (err) {
                    URL.revokeObjectURL(url);
                    reject(err);
                }
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Imagem invalida'));
            };
            img.src = url;
        });
    },

    /* ----------------------------------------
       Parsing de texto
       ---------------------------------------- */

    parse() {
        const text = document.getElementById('import-text').value;
        const blocks = this.parseText(text);
        const total = blocks.reduce((sum, b) => sum + b.exercises.length, 0);

        if (total === 0) {
            App.showToast('Nenhum exercicio encontrado');
            return;
        }

        this.parsedBlocks = blocks;
        this.renderPreview();
        this.showStep('preview');
    },

    parseText(raw) {
        const lines = String(raw || '').replace(/\r/g, '').split('\n');
        const blocks = [];
        let current = null;

        lines.forEach(rawLine => {
            const line = rawLine.replace(/\s+/g, ' ').trim();
            if (!line) return;

            const header = this.matchHeader(line);
            if (header) {
                current = { name: header.name, subtitle: header.subtitle, exercises: [] };
                blocks.push(current);
                return;
            }

            if (!current) {
                current = { name: 'Treino Importado', subtitle: '', exercises: [] };
                blocks.push(current);
            }

            const ex = this.parseExerciseLine(line);
            if (ex) current.exercises.push(ex);
        });

        return blocks.filter(b => b.exercises.length > 0);
    },

    matchHeader(line) {
        // "Treino A", "Treino A - Peito e Triceps", "Dia B:", "Workout C", "Treino A (importado)"
        let m = line.match(/^(?:treino|dia|workout)\s+([a-z0-9]{1,3})\s*(.*)$/i);
        if (m && !/^(?:de|da|do|das|dos|em|com|para)$/i.test(m[1])) {
            const token = m[1].toUpperCase();
            const subtitle = (m[2] || '')
                .replace(/^[\s:()\[\]\-–—.,|]+/, '')
                .replace(/[\s:()\[\]\-–—.,|]+$/, '')
                .trim();
            return { name: 'Treino ' + token, subtitle };
        }

        // "A) Peito e Triceps", "B - Costas", "C:"
        if (/^[a-e]\s*[):.\-]\s*\S/i.test(line) && !/\d/.test(line) && line.length <= 40) {
            m = line.match(/^([a-e])\s*[):.\-]\s*(.*)$/i);
            if (m) {
                return {
                    name: 'Treino ' + m[1].toUpperCase(),
                    subtitle: (m[2] || '').trim()
                };
            }
        }

        return null;
    },

    parseExerciseLine(line) {
        let s = ' ' + line + ' ';

        // Descanso: "descanso 90s", "rest: 60"
        let restTime = null;
        const restMatch = s.match(/\s(?:descanso|descanse|rest)\s*[:\-]?\s*(\d{1,3})\s*(?:s|seg|segundos)?\s/i);
        if (restMatch) {
            restTime = parseInt(restMatch[1], 10);
            s = s.replace(restMatch[0], ' ');
        }

        // Remove palavras de unidade e parenteses para facilitar o match
        let t = s.replace(/[()]/g, ' ');
        t = t.replace(/\b(?:series|séries|reps|rep|repeticoes|repetições|vezes)\b/gi, ' ');
        t = t.replace(/\s+/g, ' ');

        let setsCount = null;
        let repsList = null;
        let weight = null;
        let consumed = null;

        // "4x10x60kg", "4 x 8 @ 80"
        let m = t.match(/(\d{1,2})\s*[x×]\s*(\d{1,3})\s*[x×]\s*(\d+(?:[.,]\d+)?)/);
        if (m) {
            setsCount = parseInt(m[1], 10);
            repsList = [parseInt(m[2], 10)];
            weight = parseFloat(m[3].replace(',', '.'));
            consumed = m[0];
        }

        // "4x10", "4 x 10,10,8", "4x10-12", "4x(10,10,8,8)" (parenteses ja removidos)
        if (setsCount == null) {
            m = t.match(/(\d{1,2})\s*[x×]\s*(\d{1,3}(?:\s*,\s*\d{1,3})*)(?:\s*[-–]\s*\d{1,3})?/);
            if (m) {
                setsCount = parseInt(m[1], 10);
                repsList = m[2].split(',').map(v => parseInt(v.trim(), 10)).filter(v => Number.isFinite(v));
                consumed = m[0];
            }
        }

        let name = t;
        if (consumed) {
            name = t.replace(consumed, ' ');
        }

        // Peso fora do padrao x: "@ 60", "60kg", numero final solto
        if (weight == null) {
            m = name.match(/@\s*(\d+(?:[.,]\d+)?)\s*(?:kg|kgs|quilos?)?/i);
            if (m) {
                weight = parseFloat(m[1].replace(',', '.'));
                name = name.replace(m[0], ' ');
            }
        }
        if (weight == null) {
            m = name.match(/(\d+(?:[.,]\d+)?)\s*(?:kg|kgs|quilos?)\b/i);
            if (m) {
                weight = parseFloat(m[1].replace(',', '.'));
                name = name.replace(m[0], ' ');
            }
        }
        if (weight == null && setsCount != null) {
            m = name.match(/\s(\d+(?:[.,]\d+)?)\s*$/);
            if (m) {
                weight = parseFloat(m[1].replace(',', '.'));
                name = name.replace(m[0], ' ');
            }
        }

        name = name.replace(/[@]/g, ' ').replace(/\bkg\b/gi, ' ');
        name = name.replace(/[\s\-–—:;,.|]+$/, '').replace(/^[\s\-–—:;,.|]+/, '').trim();

        // Sem padrao de series: "Abdominal 30" -> 3x30, ou default 3x12
        if (setsCount == null) {
            if (!name) return null;
            const trailing = name.match(/\s(\d{1,3})$/);
            let reps = 12;
            if (trailing) {
                reps = parseInt(trailing[1], 10);
                name = name.replace(trailing[0], '').trim();
            }
            if (!name) return null;
            setsCount = 3;
            repsList = [reps];
        }

        if (!name || !Number.isFinite(setsCount) || setsCount < 1) return null;
        setsCount = Math.min(setsCount, 30);

        if (!repsList || repsList.length === 0) repsList = [12];
        repsList = repsList.map(r => (Number.isFinite(r) && r > 0 ? r : 12));

        return {
            name,
            setsCount,
            reps: repsList,
            weight: Number.isFinite(weight) && weight >= 0 ? weight : 0,
            restTime: Number.isFinite(restTime) ? restTime : null,
            muscle: this.resolveMuscle(name)
        };
    },

    resolveMuscle(name) {
        try {
            if (typeof Workout !== 'undefined' && Workout.resolveMuscleForName) {
                return Workout.resolveMuscleForName(name);
            }
        } catch (e) { /* noop */ }
        return null;
    },

    /* ----------------------------------------
       Preview
       ---------------------------------------- */

    renderPreview() {
        const container = document.getElementById('import-preview-list');
        const blocks = this.parsedBlocks || [];
        let unknownMuscles = 0;

        const html = blocks.map(block => {
            const rows = block.exercises.map(ex => {
                if (!ex.muscle) unknownMuscles++;
                const repsStr = ex.reps.length > 1 ? `(${ex.reps.join(',')})` : ex.reps[0];
                const weightStr = ex.weight > 0 ? ` @ ${ex.weight}kg` : '';
                return `
                    <div class="import-ex-row">
                        <span class="import-ex-name">${this.escapeHtml(ex.name)}</span>
                        <span class="import-ex-sets">${ex.setsCount}x${repsStr}${weightStr}</span>
                    </div>
                `;
            }).join('');

            const subtitle = block.subtitle ? ` <span class="import-block-subtitle">${this.escapeHtml(block.subtitle)}</span>` : '';
            return `
                <div class="import-block">
                    <div class="import-block-header">
                        <span class="import-block-name">${this.escapeHtml(block.name)}</span>${subtitle}
                        <span class="import-block-count">${block.exercises.length} exercicio${block.exercises.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div class="import-block-exs">${rows}</div>
                </div>
            `;
        }).join('');

        const warning = unknownMuscles > 0
            ? `<p class="import-note">${unknownMuscles} exercicio${unknownMuscles !== 1 ? 's' : ''} sem grupo muscular identificado (sera marcado como Peito - edite depois no app).</p>`
            : '';

        container.innerHTML = html + warning;
    },

    escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    },

    /* ----------------------------------------
       Aplicar importacao
       ---------------------------------------- */

    findExistingWorkout(block) {
        const workouts = Storage.getActiveProgramWorkouts();
        const blockKey = Storage.nameKey(block.name);
        let target = workouts.find(w => Storage.nameKey(w.name) === blockKey);
        if (target) return target;

        // Fallback: comparar letra (A-E), ex: "Dia B" -> "Treino B"
        const letterOf = (name) => {
            const m = String(name).match(/\b(?:treino|dia|workout)\s+([a-e])\b/i)
                || String(name).match(/^([a-e])$/i);
            return m ? m[1].toUpperCase() : null;
        };
        const blockLetter = letterOf(block.name);
        if (!blockLetter) return null;

        const candidates = workouts.filter(w => letterOf(w.name) === blockLetter);
        return candidates.length === 1 ? candidates[0] : null;
    },

    apply() {
        if (!this.parsedBlocks || this.parsedBlocks.length === 0) {
            App.showToast('Nada para importar');
            return;
        }

        const modeEl = document.querySelector('input[name="import-dest"]:checked');
        const mode = modeEl ? modeEl.value : 'new';

        let created = 0;
        let removed = 0;
        let merged = 0;

        // Substituir: apaga TODOS os treinos do programa atual (com confirmacao)
        if (mode === 'replace') {
            const current = Storage.getActiveProgramWorkouts();
            if (current.length > 0) {
                const ok = confirm(
                    `Apagar os ${current.length} treinos atuais e manter apenas os importados? O historico sera mantido.`
                );
                if (!ok) return;
                current.forEach(w => {
                    Storage.deleteWorkout(w.id);
                    removed++;
                });
            }
        }

        const createWorkout = (name, subtitle) => {
            const existing = Storage.getActiveProgramWorkouts();
            let finalName = name;
            let i = 0;
            while (existing.some(w => Storage.nameKey(w.name) === Storage.nameKey(finalName))) {
                i++;
                finalName = i === 1 ? name + ' (importado)' : `${name} (importado ${i})`;
            }
            created++;
            return Storage.addWorkout(finalName, subtitle || '');
        };

        this.parsedBlocks.forEach(block => {
            const exercises = block.exercises.map(ex => Storage.buildExercise({
                name: ex.name,
                muscle: ex.muscle || 'chest',
                restTime: ex.restTime || 90,
                sets: Array.from({ length: ex.setsCount }, (_, i) => ({
                    type: 'normal',
                    targetReps: ex.reps[i] != null ? ex.reps[i] : ex.reps[ex.reps.length - 1],
                    weight: ex.weight
                }))
            }));

            if (mode === 'new' || mode === 'replace') {
                const w = createWorkout(block.name, block.subtitle);
                Storage.saveExercises(w.id, exercises);
                return;
            }

            // merge: soma nos exercicios de treino existente de mesmo nome
            const target = this.findExistingWorkout(block);
            if (!target) {
                const w = createWorkout(block.name, block.subtitle);
                Storage.saveExercises(w.id, exercises);
                return;
            }

            const existingExercises = Storage.getExercises(target.id);
            Storage.saveExercises(target.id, existingExercises.concat(exercises));
            merged++;
        });

        this.hide();
        App.renderWorkouts();
        App.updateBodyMap();

        const parts = [];
        if (removed) parts.push(`${removed} antigo${removed !== 1 ? 's' : ''} removido${removed !== 1 ? 's' : ''}`);
        if (created) parts.push(`${created} novo${created !== 1 ? 's' : ''}`);
        if (merged) parts.push(`${merged} mesclado${merged !== 1 ? 's' : ''}`);
        App.showToast('Importado: ' + parts.join(', '));
    }
};
