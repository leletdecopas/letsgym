/* ============================================
   STORAGE - Persistencia em localStorage
   ============================================ */

const Storage = {
    KEYS: {
        WELCOMED: 'gymtracker_welcomed',
        WORKOUTS: 'gymtracker_workouts',
        EXERCISES: 'gymtracker_exercises',
        HISTORY: 'gymtracker_history',
        CURRENT_WORKOUT: 'gymtracker_current_workout',
        TIMER: 'gymtracker_timer',
        REST_TIMER: 'gymtracker_rest_timer',
        THEME: 'gymtracker_theme',
        BODY_SEX: 'gymtracker_body_sex',
        WEEK_GOAL: 'gymtracker_week_goal',
        PROGRAMS: 'gymtracker_programs',
        ACTIVE_PROGRAM: 'gymtracker_active_program'
    },

    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            return false;
        }
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    isWelcomed() {
        return this.get(this.KEYS.WELCOMED) === true;
    },

    setWelcomed() {
        this.set(this.KEYS.WELCOMED, true);
    },

    getDefaultWorkouts() {
        return [
            { id: 'workout_a', name: 'Treino A', subtitle: '' },
            { id: 'workout_b', name: 'Treino B', subtitle: '' },
            { id: 'workout_c', name: 'Treino C', subtitle: '' },
            { id: 'workout_d', name: 'Treino D', subtitle: '' },
            { id: 'workout_e', name: 'Treino E', subtitle: '' }
        ];
    },

    getWorkouts() {
        const workouts = this.get(this.KEYS.WORKOUTS);
        if (!workouts) {
            const defaults = this.getDefaultWorkouts();
            this.set(this.KEYS.WORKOUTS, defaults);
            return defaults;
        }
        return workouts;
    },

    saveWorkouts(workouts) {
        this.set(this.KEYS.WORKOUTS, workouts);
    },

    addWorkout(name, subtitle = '', programId = null) {
        // Garante migracao/stamp ANTES de ler o array (evita sobrescrever sem programId)
        const pid = programId || this.getActiveProgram().id;
        const workouts = this.getWorkouts();
        const workout = {
            id: 'workout_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            name,
            subtitle,
            programId: pid
        };
        workouts.push(workout);
        this.saveWorkouts(workouts);
        return workout;
    },

    deleteWorkout(workoutId) {
        const workouts = this.getWorkouts().filter(w => w.id !== workoutId);
        this.saveWorkouts(workouts);

        const allExercises = this.get(this.KEYS.EXERCISES) || {};
        delete allExercises[workoutId];
        this.set(this.KEYS.EXERCISES, allExercises);

        if (this.getCurrentWorkout() === workoutId) {
            this.clearCurrentWorkout();
        }
    },

    /* ----------------------------------------
       PROGRAMAS (Treinos Salvos)
       ---------------------------------------- */

    ensureProgram() {
        let programs = this.get(this.KEYS.PROGRAMS);
        const workouts = this.getWorkouts();

        // Migração: primeira execução -> um programa com todos os workouts
        if (!Array.isArray(programs) || programs.length === 0) {
            const program = { id: this.genId('prog'), name: 'Programa atual', note: '' };
            programs = [program];
            this.set(this.KEYS.PROGRAMS, programs);
            this.saveWorkouts(workouts.map(w => ({ ...w, programId: program.id })));
            this.set(this.KEYS.ACTIVE_PROGRAM, program.id);
            return programs;
        }

        // Garante programa ativo valido
        const activeId = this.get(this.KEYS.ACTIVE_PROGRAM);
        const validActive = (activeId && programs.some(p => p.id === activeId))
            ? activeId
            : programs[0].id;
        if (activeId !== validActive) this.set(this.KEYS.ACTIVE_PROGRAM, validActive);

        // Garante que todo workout pertence a um programa valido
        let dirty = false;
        const stamped = workouts.map(w => {
            if (w.programId && programs.some(p => p.id === w.programId)) return w;
            dirty = true;
            return { ...w, programId: validActive };
        });
        if (dirty) this.saveWorkouts(stamped);

        return programs;
    },

    getPrograms() {
        return this.ensureProgram();
    },

    savePrograms(programs) {
        this.set(this.KEYS.PROGRAMS, programs);
    },

    getActiveProgram() {
        const programs = this.ensureProgram();
        const activeId = this.get(this.KEYS.ACTIVE_PROGRAM);
        return programs.find(p => p.id === activeId) || programs[0];
    },

    setActiveProgram(programId) {
        const programs = this.ensureProgram();
        const program = programs.find(p => p.id === programId);
        if (!program) return null;
        this.set(this.KEYS.ACTIVE_PROGRAM, program.id);
        return program;
    },

    addProgram(name, note = '') {
        const programs = this.ensureProgram();
        const program = { id: this.genId('prog'), name, note };
        programs.push(program);
        this.savePrograms(programs);
        this.set(this.KEYS.ACTIVE_PROGRAM, program.id);
        return program;
    },

    updateProgram(programId, updates) {
        const programs = this.ensureProgram();
        const index = programs.findIndex(p => p.id === programId);
        if (index === -1) return null;
        if (updates.name != null) programs[index].name = updates.name;
        if (updates.note != null) programs[index].note = updates.note;
        this.savePrograms(programs);
        return programs[index];
    },

    deleteProgram(programId) {
        let programs = this.ensureProgram();
        const program = programs.find(p => p.id === programId);
        if (!program) return false;
        if (programs.length <= 1) return false;

        this.getWorkouts()
            .filter(w => w.programId === programId)
            .forEach(w => this.deleteWorkout(w.id));

        programs = programs.filter(p => p.id !== programId);
        this.savePrograms(programs);

        if (this.get(this.KEYS.ACTIVE_PROGRAM) === programId) {
            this.set(this.KEYS.ACTIVE_PROGRAM, programs[0].id);
        }
        return true;
    },

    duplicateProgram(programId) {
        const programs = this.ensureProgram();
        const source = programs.find(p => p.id === programId);
        if (!source) return null;

        const copy = {
            id: this.genId('prog'),
            name: source.name + ' (copia)',
            note: source.note || ''
        };
        programs.push(copy);
        this.savePrograms(programs);

        this.getWorkouts()
            .filter(w => w.programId === programId)
            .forEach(w => {
                const workoutCopy = this.addWorkout(w.name, w.subtitle || '', copy.id);
                const exercises = this.getExercises(w.id).map(ex => this.buildExerciseFromSnapshot(ex));
                this.saveExercises(workoutCopy.id, exercises);
            });

        return copy;
    },

    getProgramWorkouts(programId) {
        this.ensureProgram();
        return this.getWorkouts().filter(w => w.programId === programId);
    },

    getActiveProgramWorkouts() {
        const program = this.getActiveProgram();
        return this.getWorkouts().filter(w => w.programId === program.id);
    },

    genId(prefix) {
        return prefix + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    },

    buildExercise(data) {
        const exercise = {
            id: this.genId('ex'),
            name: data.name,
            muscle: data.muscle || 'chest',
            restTime: data.restTime || 90,
            sets: []
        };

        const sets = Array.isArray(data.sets) ? data.sets : [];
        exercise.sets = sets.map(s => ({
            id: this.genId('set'),
            type: s.type || 'normal',
            targetReps: Number.isFinite(s.targetReps) ? s.targetReps : 12,
            weight: Number.isFinite(s.weight) ? s.weight : 0,
            completed: false,
            completedAt: null
        }));

        return exercise;
    },

    buildExerciseFromSnapshot(ex) {
        return this.buildExercise({
            name: ex.name,
            muscle: ex.muscle,
            restTime: ex.restTime || 90,
            sets: Array.isArray(ex.sets) ? ex.sets : []
        });
    },

    duplicateWorkout(workoutId) {
        const src = this.getWorkouts().find(w => w.id === workoutId);
        if (!src) return null;

        const copy = this.addWorkout(src.name + ' (cópia)', src.subtitle || '');
        const exercises = this.getExercises(workoutId).map(ex => this.buildExerciseFromSnapshot(ex));
        this.saveExercises(copy.id, exercises);
        return copy;
    },

    getExercises(workoutId) {
        const allExercises = this.get(this.KEYS.EXERCISES) || {};
        const exercises = allExercises[workoutId] || [];
        // Migrate old format to new format
        return exercises.map(ex => this.migrateExercise(ex));
    },

    migrateExercise(exercise) {
        // If exercise has old format (sets as number), migrate to new format
        if (exercise.sets && typeof exercise.sets === 'number') {
            const oldSets = exercise.sets;
            const oldReps = exercise.reps || 12;
            const oldWeight = exercise.weight || 0;
            const newSets = [];

            for (let i = 0; i < oldSets; i++) {
                newSets.push({
                    id: 'set_' + Date.now() + '_' + i + '_' + Math.random().toString(36).substr(2, 5),
                    type: 'normal',
                    targetReps: oldReps,
                    weight: oldWeight,
                    completed: false,
                    completedAt: null
                });
            }

            return {
                ...exercise,
                sets: newSets
            };
        }
        // If exercise already has new format (sets as array)
        if (Array.isArray(exercise.sets)) {
            return exercise;
        }
        // Fallback
        return {
            ...exercise,
            sets: []
        };
    },

    saveExercises(workoutId, exercises) {
        const allExercises = this.get(this.KEYS.EXERCISES) || {};
        allExercises[workoutId] = exercises;
        this.set(this.KEYS.EXERCISES, allExercises);
    },

    addExercise(workoutId, exercise) {
        const exercises = this.getExercises(workoutId);
        exercise.id = 'ex_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);

        // Ensure sets is an array
        if (!exercise.sets || !Array.isArray(exercise.sets)) {
            const numSets = exercise.sets || 3;
            const reps = exercise.reps || 12;
            const weight = exercise.weight || 0;
            exercise.sets = [];

            for (let i = 0; i < numSets; i++) {
                exercise.sets.push({
                    id: 'set_' + Date.now() + '_' + i + '_' + Math.random().toString(36).substr(2, 5),
                    type: 'normal',
                    targetReps: reps,
                    weight: weight,
                    completed: false,
                    completedAt: null
                });
            }
        }

        exercises.push(exercise);
        this.saveExercises(workoutId, exercises);
        return exercise;
    },

    updateExercise(workoutId, exerciseId, updatedExercise) {
        const exercises = this.getExercises(workoutId);
        const index = exercises.findIndex(e => e.id === exerciseId);
        if (index !== -1) {
            exercises[index] = { ...exercises[index], ...updatedExercise };
            this.saveExercises(workoutId, exercises);
            return exercises[index];
        }
        return null;
    },

    deleteExercise(workoutId, exerciseId) {
        const exercises = this.getExercises(workoutId);
        const filtered = exercises.filter(e => e.id !== exerciseId);
        this.saveExercises(workoutId, filtered);
    },

    moveExercise(workoutId, exerciseId, direction) {
        const exercises = this.getExercises(workoutId);
        const index = exercises.findIndex(e => e.id === exerciseId);
        const target = index + direction;
        if (index === -1 || target < 0 || target >= exercises.length) return false;
        const [moved] = exercises.splice(index, 1);
        exercises.splice(target, 0, moved);
        this.saveExercises(workoutId, exercises);
        return true;
    },

    toggleSet(workoutId, exerciseId, setId) {
        const exercises = this.getExercises(workoutId);
        const exercise = exercises.find(e => e.id === exerciseId);
        if (!exercise) return null;

        const set = exercise.sets.find(s => s.id === setId);
        if (!set) return null;

        set.completed = !set.completed;
        set.completedAt = set.completed ? new Date().toISOString() : null;

        this.saveExercises(workoutId, exercises);
        return { exercise, set };
    },

    resetWorkoutSets(workoutId) {
        const exercises = this.getExercises(workoutId);
        exercises.forEach(ex => {
            (ex.sets || []).forEach(s => {
                s.completed = false;
                s.completedAt = null;
            });
        });
        this.saveExercises(workoutId, exercises);
    },

    addSet(workoutId, exerciseId) {
        const exercises = this.getExercises(workoutId);
        const exercise = exercises.find(e => e.id === exerciseId);
        if (!exercise) return null;

        // Clone last set values
        const lastSet = exercise.sets[exercise.sets.length - 1];
        const newSet = {
            id: 'set_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            type: 'normal',
            targetReps: lastSet ? lastSet.targetReps : 12,
            weight: lastSet ? lastSet.weight : 0,
            completed: false,
            completedAt: null
        };

        exercise.sets.push(newSet);
        this.saveExercises(workoutId, exercises);
        return exercise;
    },

    removeSet(workoutId, exerciseId, setId) {
        const exercises = this.getExercises(workoutId);
        const exercise = exercises.find(e => e.id === exerciseId);
        if (!exercise) return null;

        exercise.sets = exercise.sets.filter(s => s.id !== setId);
        this.saveExercises(workoutId, exercises);
        return exercise;
    },

    updateSet(workoutId, exerciseId, setId, updates) {
        const exercises = this.getExercises(workoutId);
        const exercise = exercises.find(e => e.id === exerciseId);
        if (!exercise) return null;

        const set = exercise.sets.find(s => s.id === setId);
        if (!set) return null;

        Object.assign(set, updates);
        this.saveExercises(workoutId, exercises);
        return { exercise, set };
    },

    getHistory() {
        return this.get(this.KEYS.HISTORY) || [];
    },

    addHistoryEntry(entry, date = null) {
        const history = this.getHistory();
        entry.id = 'hist_' + Date.now();
        const when = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
        entry.date = when.toISOString();
        history.unshift(entry);
        this.set(this.KEYS.HISTORY, history);
        return entry;
    },

    updateHistoryEntryDate(id, date) {
        if (!(date instanceof Date) || isNaN(date.getTime())) return null;
        const history = this.getHistory();
        const entry = history.find(e => e.id === id);
        if (!entry) return null;
        entry.date = date.toISOString();
        this.set(this.KEYS.HISTORY, history);
        return entry;
    },

    deleteHistoryEntry(id) {
        const history = this.getHistory().filter(entry => entry.id !== id);
        this.set(this.KEYS.HISTORY, history);
    },

    clearHistory() {
        this.set(this.KEYS.HISTORY, []);
    },

    getExerciseMaxWeight(ex, onlyCompleted = true) {
        const toNumber = (w) => {
            const n = typeof w === 'number' ? w : parseFloat(w);
            return Number.isFinite(n) ? n : 0;
        };

        if (Array.isArray(ex.sets)) {
            let max = 0;
            ex.sets.forEach(s => {
                if (onlyCompleted && !s.completed) return;
                const w = toNumber(s.weight);
                if (w > max) max = w;
            });
            return max;
        }
        if (typeof ex.sets === 'number') {
            return toNumber(ex.weight);
        }
        return 0;
    },

    nameKey(str) {
        return String(str == null ? '' : str)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim()
            .replace(/\s+/g, ' ');
    },

    // Formata Date no valor esperado por <input type="datetime-local"> (hora local)
    toDateTimeLocal(date) {
        const d = (date instanceof Date && !isNaN(date.getTime())) ? date : new Date();
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    },

    // Converte valor de datetime-local em Date (local) ou null se invalido
    parseDateTimeLocal(value) {
        if (!value) return null;
        const d = new Date(value);
        return isNaN(d.getTime()) ? null : d;
    },

    getBestWeight(exerciseName) {
        const name = this.nameKey(exerciseName);
        if (!name) return 0;
        let best = 0;
        this.getHistory().forEach(entry => {
            (entry.exercises || []).forEach(ex => {
                if (this.nameKey(ex.name) !== name) return;
                const max = this.getExerciseMaxWeight(ex, true);
                if (max > best) best = max;
            });
        });
        return best;
    },

    getPRsForSession(exercises) {
        const prs = [];
        exercises.forEach(ex => {
            const current = this.getExerciseMaxWeight(ex, true);
            if (current <= 0) return;
            const previous = this.getBestWeight(ex.name);
            if (previous > 0 && current > previous) {
                prs.push({
                    name: ex.name,
                    weight: current,
                    previous,
                    delta: Math.round((current - previous) * 100) / 100
                });
            }
        });
        return prs;
    },

    setCurrentWorkout(workoutId) {
        this.set(this.KEYS.CURRENT_WORKOUT, workoutId);
    },

    getCurrentWorkout() {
        return this.get(this.KEYS.CURRENT_WORKOUT);
    },

    clearCurrentWorkout() {
        this.remove(this.KEYS.CURRENT_WORKOUT);
    },

    getTimerState() {
        return this.get(this.KEYS.TIMER);
    },

    setTimerState(state) {
        this.set(this.KEYS.TIMER, state);
    },

    clearTimerState() {
        this.remove(this.KEYS.TIMER);
    },

    getRestTimerState() {
        return this.get(this.KEYS.REST_TIMER);
    },

    setRestTimerState(state) {
        this.set(this.KEYS.REST_TIMER, state);
    },

    clearRestTimerState() {
        this.remove(this.KEYS.REST_TIMER);
    },

    getTheme() {
        return this.get(this.KEYS.THEME);
    },

    setTheme(theme) {
        this.set(this.KEYS.THEME, theme);
    },

    getBodySex() {
        const value = this.get(this.KEYS.BODY_SEX);
        return value === 'female' ? 'female' : 'male';
    },

    setBodySex(sex) {
        this.set(this.KEYS.BODY_SEX, sex === 'female' ? 'female' : 'male');
    },

    getWeekGoal() {
        const value = parseInt(this.get(this.KEYS.WEEK_GOAL), 10);
        if (Number.isFinite(value) && value >= 0 && value <= 7) return value;
        return 4;
    },

    setWeekGoal(days) {
        const value = parseInt(days, 10);
        if (!Number.isFinite(value) || value < 1 || value > 7) return false;
        this.set(this.KEYS.WEEK_GOAL, value);
        return true;
    }
};
