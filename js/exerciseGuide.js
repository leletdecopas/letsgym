/* ============================================
   EXERCISE GUIDE - Como fazer (GIF + passos)
   Animacoes: ExerciseGymGifsDB via jsDelivr
   (pinado em @v1.1.0, cacheado pelo service worker)
   ============================================ */

const Guide = {
    BASE: 'https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0',

    /* Mapa: nome normalado (Storage.nameKey) -> { f: arquivo do gif, d: passos } */
    MAP: {
        /* Peito */
        'supino reto': { f: 'pectorals/barbell-bench-press.gif', d: ['Deite no banco com os pes firmes no chao.', 'Segure a barra um pouco mais afastado que os ombros.', 'Desca a barra ate o peito com controle e empurre de volta.', 'Mantenha gluteos e escapulas apoiadas no banco.'] },
        'supino reto com halteres': { f: 'pectorals/dumbbell-bench-press.gif', d: ['Deite no banco segurando um halter em cada mao, a altura do peito.', 'Empurre os halteres para cima ate estender os bracos.', 'Desca ate sentir alongamento no peito, cotovelos levemente abertos.', 'Evite bater os halteres no topo.'] },
        'supino inclinado': { f: 'pectorals/barbell-incline-bench-press.gif', d: ['Ajuste o banco em 30 a 45 graus.', 'Segure a barra um pouco mais afastada que os ombros.', 'Desca a barra ate a parte superior do peito e empurre para cima.', 'Mantenha os ombros para baixo e para tras.'] },
        'supino inclinado com halteres': { f: 'pectorals/dumbbell-incline-bench-press.gif', d: ['Deite no banco inclinado com um halter em cada mao.', 'Empurre os halteres para cima ate quase se tocarem.', 'Desca com controle ate alinhar com o peito.', 'Nao arqueie a lombar excessivamente.'] },
        'supino declinado': { f: 'pectorals/barbell-decline-bench-press.gif', d: ['Deite no banco declinado com os pes presos no apoio.', 'Segure a barra na largura dos ombros.', 'Desca a barra ate a base do peito e empurre para cima.', 'Mantenha a cabeca e as escapulas apoiadas.'] },
        'supino close': { f: 'triceps/barbell-close-grip-bench-press.gif', d: ['Deite no banco com pegada mais fechada que os ombros.', 'Mantenha os cotovelos proximos ao tronco.', 'Desca a barra ate o peito e empurre concentrando no triceps.', 'Nao deixe os cotovelos abrirem.'] },
        'supino na maquina': { f: 'pectorals/lever-chest-press.gif', d: ['Ajuste o banco e as alcadas na altura do peito.', 'Segure as alcadas na largura dos ombros.', 'Empurre ate estender os bracos sem travar os cotovelos.', 'Desca com controle repetindo o movimento.'] },
        'crucifixo': { f: 'pectorals/dumbbell-fly.gif', d: ['Deite no banco com um halter em cada mao, bracos abertos.', 'Abra os bracos em arco ate sentir o alongamento no peito.', 'Junte os halteres acima do peito contraindo o peitoral.', 'Mantenha os cotovelos levemente flexionados.'] },
        'crucifixo inclinado': { f: 'pectorals/dumbbell-incline-fly.gif', d: ['Deite no banco inclinado com os halteres a frente do peito.', 'Abra os bracos em arco lateralmente com cotovelos semiflexionados.', 'Junte os halteres acima do peito controlando o movimento.', 'Nao desca demais para proteger os ombros.'] },
        'crucifixo com cabo': { f: 'pectorals/cable-standing-fly.gif', d: ['Fique entre as polias com as alcadas nas maos.', 'Fique levemente inclinado a frente, um pe a frente do outro.', 'Traga as alcadas a frente do peito unindo os bracos.', 'Controle a volta sentindo o alongamento.'] },
        'peck deck': { f: 'pectorals/lever-seated-fly.gif', d: ['Sente-se com as costas encostadas no apoio.', 'Ajuste as alcadas na altura do peito.', 'Traga os cotovelos/joinhas a frente contraindo o peito.', 'Volte controlando ate sentir alongamento.'] },
        'flexao de braco': { f: 'pectorals/push-up.gif', d: ['Apoie as maos no chao na largura dos ombros.', 'Mantenha o corpo alinhado da cabeca aos pes.', 'Desca ate o peito quase tocar o chao.', 'Empurre de volta estendendo os bracos.'] },
        'pullover com barra': { f: 'lats/barbell-pullover.gif', d: ['Deite segurando a barra sobre o peito.', 'Com cotovelos levemente flexionados, desca a barra atras da cabeca.', 'Sinta o alongamento de costas e peito.', 'Traga a barra de volta ate sobre o peito.'] },
        'pullover na maquina': { f: 'lats/lever-pullover.gif', d: ['Sente-se com as costas encostadas e segure as alcadas.', 'Com os bracos a frente, puxe para baixo ate a frente do corpo.', 'Contraia as costas no fim do movimento.', 'Volte controlando ate o alongamento.'] },

        /* Costas */
        'remada curvada': { f: 'upper-back/barbell-bent-over-row.gif', d: ['Incline o tronco para frente com a lombar reta.', 'Segure a barra na largura dos ombros.', 'Puxe a barra ate o abdomem contraindo as escapulas.', 'Desca controlando sem arredondar as costas.'] },
        'remada com halteres': { f: 'upper-back/dumbbell-bent-over-row.gif', d: ['Incline o tronco para frente com um halter em cada mao.', 'Puxe os halteres para cima em direcao ao quadril.', 'Contraia as escapulas no topo.', 'Desca com controle mantendo a lombar reta.'] },
        'remada unilateral': { f: 'upper-back/dumbbell-one-arm-bent-over-row.gif', d: ['Apoie uma mao e o joelho no banco, lombar reta.', 'Puxe o halter em arco ate o quadril.', 'Contraia a parte de baixo da costela no topo.', 'Desca completamente antes de repetir.'] },
        'remada sentada na polia': { f: 'upper-back/cable-seated-row.gif', d: ['Sente-se com os pes no apoio e joelhos levemente flexionados.', 'Segure a alaca com os bracos estendidos.', 'Puxe ate o abdomem aproximando as escapulas.', 'Volte controlando sem deixar o tronco recuar demais.'] },
        'remada na maquina': { f: 'upper-back/lever-seated-row.gif', d: ['Sente-se com o peito encostado no apoio.', 'Segure as alcadas na altura certa.', 'Puxe contraindo as costas ate as escapulas se aproximarem.', 'Volte controlando sem soltar o peso de uma vez.'] },
        'puxada frontal': { f: 'lats/cable-pulldown.gif', d: ['Sente-se com as coxas presas sob o apoio.', 'Segure a barra um pouco mais afastada que os ombros.', 'Puxe ate a barra chegar a parte superior do peito.', 'Suba controlando estendendo os bracos.'] },
        'puxada aberta': { f: 'lats/cable-pulldown-pro-lat-bar.gif', d: ['Sente-se presando as coxas, pegada bem aberta.', 'Incline levemente o tronco para tras.', 'Puxe a barra ate o peito contraindo as costas.', 'Suba controlando sem usar impulso.'] },
        'puxada com triangulo': { f: 'lats/cable-lateral-pulldown-with-v-bar.gif', d: ['Sente-se com as coxas presas e pegue a alaca em V.', 'Mantenha os cotovelos apontando para baixo.', 'Puxe ate o peito aproximando as escapulas.', 'Volte controlando ate estender os bracos.'] },
        'barra fixa': { f: 'lats/pull-up.gif', d: ['Segure a barra com pegada um pouco mais aberta que os ombros.', 'Puxe o corpo para cima ate o queixo passar da barra.', 'Contraia as costas no topo.', 'Desca controlando ate estender os bracos.'] },
        'barra fixa com peso': { f: 'lats/weighted-pull-up.gif', d: ['Cole um peso na cintura ou segure um halter entre os pes.', 'Faca uma barra fixa com controle total.', 'Puxe ate o queixo passar da barra.', 'Desca sem soltar o movimento.'] },
        'levantamento terra': { f: 'glutes/barbell-deadlift.gif', d: ['Fique com os pes na largura dos ombros diante da barra.', 'Agache pegando a barra com costas retas e peito aberto.', 'Empurre o chao e estique o quadril e os joelhos ao mesmo tempo.', 'Desca a barra controlando ate o chao mantendo as costas retas.'] },
        'encolhimento de ombros': { f: 'traps/barbell-shrug.gif', d: ['Fique em pe segurando a barra a frente das coxas.', 'Erga os ombros em direcao as orelhas contraindo os trapezios.', 'Segure a contracao por 1 segundo.', 'Desca controlando sem soltar de uma vez.'] },
        'remada cavalinho': { f: 'upper-back/lever-t-bar-row.gif', d: ['Apoie o peito no encosto da maquina.', 'Segure as alcadas com os bracos estendidos.', 'Puxe ate o abdomem contraindo as costas.', 'Volte controlando sem soltar o peso.'] },

        /* Ombros */
        'desenvolvimento com barra': { f: 'delts/barbell-standing-wide-military-press.gif', d: ['Fique em pe com a barra na altura dos ombros, pegada aberta.', 'Contraia o abdomem e a lombar.', 'Empurre a barra para cima ate estender os bracos.', 'Desca ate os ombros sem soltar o movimento.'] },
        'desenvolvimento com halteres': { f: 'delts/dumbbell-standing-overhead-press.gif', d: ['Fique em pe segurando um halter em cada mao na altura dos ombros.', 'Empurre para cima ate estender os bracos sem travar.', 'Desca controlando ate a altura dos ombros.', 'Mantenha o core firme sem arquear as costas.'] },
        'desenvolvimento na maquina': { f: 'delts/lever-shoulder-press.gif', d: ['Sente-se com as costas no apoio e segure as alcadas.', 'Empurre ate estender os bracos.', 'Desca ate quase tocar os ombros.', 'Repita sem bater o peso.'] },
        'desenvolvimento arnold': { f: 'delts/dumbbell-arnold-press.gif', d: ['Sente-se com halteres a frente do rosto, palmas para voce.', 'Gire os halteres enquanto empurra para cima.', 'No topo, as palmas ficam para frente.', 'Desca revertendo o giro ate a posicao inicial.'] },
        'elevacao lateral': { f: 'delts/dumbbell-lateral-raise.gif', d: ['Fique em pe com um halter em cada mao a frente das coxas.', 'Erga os bracos lateralmente ate a altura dos ombros.', 'Cotovelos levemente flexionados, sem balancar o corpo.', 'Desca controlando.'] },
        'elevacao frontal': { f: 'delts/dumbbell-front-raise.gif', d: ['Segure os halteres a frente das coxas.', 'Erga um ou os dois bracos ate a altura dos ombros.', 'Sem usar impulso do tronco.', 'Desca controlando.'] },
        'elevacao posterior': { f: 'delts/dumbbell-rear-delt-raise.gif', d: ['Incline o tronco para frente quase paralelo ao chao.', 'Erga os halteres lateralmente contraindo os deltoides posteriores.', 'Cotovelos levemente flexionados.', 'Desca sem deixar o peso puxar as escapulas.'] },
        'remada vertical': { f: 'delts/barbell-upright-row.gif', d: ['Fique em pe segurando a barra a frente das coxas, pegada fechada.', 'Puxe a barra subindo ate o queixo, cotovelos acima das maos.', 'Contraia os ombros no topo.', 'Desca controlando.'] },
        'crucifixo inverso': { f: 'delts/dumbbell-reverse-fly.gif', d: ['Incline o tronco para frente com halteres abaixo do peito.', 'Abra os bracos lateralmente ate a altura dos ombros.', 'Contraia as escapulas.', 'Desca controlando.'] },
        'elevacao lateral na polia': { f: 'delts/cable-lateral-raise.gif', d: ['Fique de lado a polia com a alaca na mao mais proxima.', 'Erga o brao lateralmente ate a altura do ombro.', 'Sem girar o tronco.', 'Desca controlando.'] },

        /* Biceps */
        'rosca direta': { f: 'biceps/barbell-curl.gif', d: ['Fique em pe segurando a barra com pegada para baixo.', 'Mantenha os cotovelos colados ao tronco.', 'Suba a barra ate os ombros contraindo o biceps.', 'Desca controlando sem balancar o corpo.'] },
        'rosca com halteres': { f: 'biceps/dumbbell-biceps-curl.gif', d: ['Segure um halter em cada mao, palmas para frente.', 'Suba os halteres alternando ou simultaneamente.', 'Cotovelos fixos ao lado do tronco.', 'Desca controlando ate estender os bracos.'] },
        'rosca alternada': { f: 'biceps/dumbbell-alternate-biceps-curl.gif', d: ['Segure os halteres com palmas para frente.', 'Suba um brao enquanto o outro permanece estendido.', 'Alterne os bracos a cada repeticao.', 'Sem balancar o tronco.'] },
        'rosca martelo': { f: 'biceps/dumbbell-hammer-curl.gif', d: ['Segure os halteres com palmas viradas para o corpo (pegada neutra).', 'Suba os halteres sem girar o punho.', 'Cotovelos colados ao tronco.', 'Desca controlando.'] },
        'rosca concentrada': { f: 'biceps/dumbbell-concentration-curl.gif', d: ['Sente-se com os pes firmes, incline o tronco a frente.', 'Apoie o cotovelo na parte interna da coxa.', 'Suba o halter ate o ombro contraindo o biceps.', 'Desca totalmente antes de repetir.'] },
        'rosca scott': { f: 'biceps/barbell-preacher-curl.gif', d: ['Ajuste o banco de Scott e apoie os bracos no encosto.', 'Segure a barra com os bracos estendidos.', 'Suba a barra ate os ombros sem levantar os ombros.', 'Desca controlando ate a extensao completa.'] },
        'rosca na polia': { f: 'biceps/cable-curl.gif', d: ['Fique de frente a polia baixa segurando a barra.', 'Cotovelos fixos ao lado do tronco.', 'Suba a barra contraindo o biceps.', 'Desca controlando.'] },
        'rosca com barra w': { f: 'biceps/ez-barbell-curl.gif', d: ['Segure a barra W na pegada confortavel dos punhos.', 'Cotovelos colados ao tronco.', 'Suba ate os ombros contraindo o biceps.', 'Desca controlando sem balancar.'] },
        'rosca inclinada': { f: 'biceps/dumbbell-incline-curl.gif', d: ['Deite no banco inclinado a 45 graus com os halteres pendendo.', 'Mantenha os cotovelos atras do tronco.', 'Suba os halteres sem mover os cotovelos.', 'Desca ate estender completamente os bracos.'] },

        /* Triceps */
        'triceps na polia com corda': { f: 'triceps/cable-pushdown-with-rope-attachment.gif', d: ['Fique de frente a polia alta com a corda.', 'Cotovelos colados ao tronco, antebraços a frente.', 'Estique os bracos para baixo separando as pontas da corda.', 'Volte controlando ate os antebraços ficarem paralelos ao chao.'] },
        'triceps na polia reto': { f: 'triceps/cable-pushdown.gif', d: ['Fique de frente a polia com barra reta.', 'Cotovelos fixos ao lado do corpo.', 'Empurre a barra para baixo ate estender os bracos.', 'Volte controlando sem soltar o peso.'] },
        'triceps testa': { f: 'triceps/barbell-lying-triceps-extension-skull-crusher.gif', d: ['Deite no banco segurando a barra acima do peito.', 'Com cotovelos fixos, desca a barra ate a testa.', 'Estenda os bracos voltando a posicao inicial.', 'Mantenha os cotovelos apontando para cima.'] },
        'triceps coice': { f: 'triceps/dumbbell-kickback.gif', d: ['Incline o tronco para frente com o halter na mao, cotovelo ao lado do corpo.', 'Estique o brao para tras ate o fim.', 'Segure a contracao do triceps por 1 segundo.', 'Volte controlando ate o cotovelo ficar a 90 graus.'] },
        'triceps na maquina': { f: 'triceps/lever-triceps-extension.gif', d: ['Sente-se com as costas no apoio e segure as alcadas.', 'Cotovelos fixos, estique os bracos para baixo.', 'Trave levemente no fim sem esticar demais.', 'Volte controlando.'] },
        'mergulho nas paralelas': { f: 'triceps/triceps-dip.gif', d: ['Apoie-se nas barras com os bracos estendidos.', 'Desca flexionando os cotovelos ate os antebraços ficarem paralelos.', 'Mantenha o tronco levemente inclinado a frente.', 'Empurre de volta ate estender os bracos.'] },
        'rosca francesa': { f: 'triceps/ez-bar-lying-close-grip-triceps-extension-behind-head.gif', d: ['Deite no banco com a barra acima do peito, pegada fechada.', 'Desca a barra atras da cabeca flexionando so os cotovelos.', 'Mantenha os cotovelos apontando para cima.', 'Estenda os bracos voltando a posicao inicial.'] },
        'extensao de triceps com halteres': { f: 'triceps/dumbbell-lying-triceps-extension.gif', d: ['Deite no banco com um halter nas duas maos acima do peito.', 'Desca o halter atras da cabeca flexionando os cotovelos.', 'Cotovelos fixos e proximos.', 'Estenda os bracos voltando ao topo.'] },

        /* Quadriceps */
        'agachamento livre': { f: 'glutes/barbell-full-squat.gif', d: ['Apoie a barra nos trapezios, pes na largura dos ombros.', 'Desca empurrando o quadril para tras ate a coxa paralela ou abaixo.', 'Mantenha o peito aberto e joelhos alinhados aos pes.', 'Empurre o chao para subir.'] },
        'agachamento na smith': { f: 'glutes/smith-full-squat.gif', d: ['Posicione-se sob a barra da smith com os pes um pouco a frente.', 'Desca flexionando os joelhos controlando a barra.', 'Suba empurrando o chao sem travar os joelhos.', 'Repita mantendo a lombar neutra.'] },
        'agachamento com halteres': { f: 'glutes/dumbbell-squat.gif', d: ['Segure um halter em cada mao ao lado do corpo ou um na frente.',             'Desca o quadril para tras ate a coxa paralela.', 'Joelhos alinhados aos pes, peito aberto.', 'Suba empurrando o chao.'] },
        'agachamento sumo': { f: 'quads/barbell-wide-squat.gif', d: ['Abra os pes bem mais que os ombros, pontas dos pes para fora.', 'Segure a barra a frente do corpo ou nos ombros.', 'Desca mantendo os joelhos abertos na direcao dos pes.', 'Suba contraindo gluteos no topo.'] },
        'leg press 45\u00b0': { f: 'glutes/sled-45-leg-press.gif', d: ['Sente-se na maquina com os pes na plataforma na largura dos ombros.', 'Solte a trava e desca ate os joelhos ficarem a 90 graus.', 'Empurre a plataforma sem esticar demais os joelhos.', 'Volte controlando ate quase encostar.'] },
        'leg press horizontal': { f: 'glutes/sled-lying-squat.gif', d: ['Deite na maquina com os pes na plataforma.', 'Desca a plataforma flexionando os joelhos.', 'Empurre ate quase estender sem travar.', 'Volte controlando.'] },
        'cadeira extensora': { f: 'quads/lever-leg-extension.gif', d: ['Sente-se com as costas no apoio e os pes atras da almofada.', 'Estique as pernas ate o fim contraindo o quadriceps.', 'Segure a contracao por 1 segundo.', 'Desca controlando sem soltar.'] },
        'hack squat': { f: 'glutes/sled-hack-squat.gif', d: ['Posicione-se na maquina com as costas e ombros no apoio.', 'Pes na plataforma na largura dos ombros.', 'Desca ate os joelhos ficarem a 90 graus.', 'Suba empurrando o chao.'] },
        'afundo com halteres': { f: 'glutes/dumbbell-lunge.gif', d: ['Fique em pe com um halter em cada mao.', 'De um passo a frente e desca ate o joelho de tras quase tocar o chao.', 'Joelho da frente alinhado ao pe.', 'Empurre para voltar a posicao inicial.'] },
        'passada com barra': { f: 'glutes/barbell-lunge.gif', d: ['Apoie a barra nos trapezios em pe.', 'De um passo a frente mantendo o tronco ereto.', 'Desca ate o joelho de tras quase tocar o chao.', 'Empurre com a perna da frente para voltar.'] },

        /* Posterior */
        'stiff': { f: 'hamstrings/barbell-straight-leg-deadlift.gif', d: ['Fique em pe com a barra a frente das coxas.', 'Mantenha os joelhos levemente flexionados e a lombar reta.', 'Desca a barra deslizando pelas pernas ate sentir o posterior.', 'Suba contraindo os gluteos sem arredondar as costas.'] },
        'stiff rumiano': { f: 'glutes/barbell-romanian-deadlift.gif', d: ['Fique em pe segurando a barra na frente das coxas.', 'Empurre o quadril para tras com os joelhos levemente flexionados.', 'Desca a barra ate a altura das canelas mantendo as costas retas.', 'Avance o quadril para subir contraindo gluteos.'] },
        'levantamento terra romeno': { f: 'glutes/dumbbell-romanian-deadlift.gif', d: ['Segure um halter em cada mao a frente das coxas.', 'Empurre o quadril para tras com ombros para tras.', 'Desca ate sentir alongamento do posterior.', 'Volte erguendo o quadril.'] },
        'mesa flexora': { f: 'hamstrings/lever-lying-leg-curl.gif', d: ['Deite de barriga para baixo com os joelhos na borda e a almofada atras dos pes.', 'Flexione os joelhos trazendo os calcanhares em direcao aos gluteos.', 'Segure a contracao por 1 segundo.', 'Volte controlando ate estender as pernas.'] },
        'cadeira flexora': { f: 'hamstrings/lever-seated-leg-curl.gif', d: ['Sente-se com as costas no apoio e a almofada acima dos tornozelos.', 'Flexione os joelhos trazendo os calcanhares para baixo.', 'Segure a contracao no fim.', 'Volte controlando.'] },
        'flexora deitada': { f: 'hamstrings/lever-lying-leg-curl.gif', d: ['Deite de barriga para baixo com os joelhos na borda e a almofada atras dos pes.', 'Flexione os joelhos trazendo os calcanhares em direcao aos gluteos.', 'Segure a contracao por 1 segundo.', 'Volte controlando ate estender as pernas.'] },
        'bom dia com barra': { f: 'hamstrings/barbell-good-morning.gif', d: ['Apoie a barra nos trapezios em pe, pes na largura dos ombros.', 'Mantenha os joelhos levemente flexionados.', 'Incline o tronco para frente com a lombar reta ate sentir o posterior.', 'Volte erguendo o tronco contraindo os gluteos.'] },
        'nordic curl': { f: 'hamstrings/glute-ham-raise.gif', d: ['Ajoelhe-se com os pes presos e o corpo ereto.', 'Desca lentamente controlando com os posteriores ate quase tocar o chao.', 'Empurre com as maos para voltar se necessario.', 'O foco esta na descida (fase eccentrica) controlada.'] },

        /* Gluteos */
        'hip thrust': { f: 'glutes/barbell-glute-bridge.gif', d: ['Apoie as escapulas no banco com a barra sobre o quadril.', 'Pes firmes no chao, joelhos a 90 graus.', 'Ergue o quadril ate o corpo ficar reto contraindo os gluteos.', 'Segure no topo e desca controlando.'] },
        'ponte de gluteo': { f: 'glutes/low-glute-bridge-on-floor.gif', d: ['Deite de costas com os joelhos flexionados e pes no chao.', 'Ergue o quadril ate alinhar com o tronco.', 'Contraia os gluteos no topo por 1 segundo.', 'Desca controlando sem encostar totalmente.'] },
        'elevacao pelvica na maquina': { f: 'glutes/barbell-glute-bridge-two-legs-on-bench-male.gif', d: ['Apoie as costas no banco com o peso sobre o quadril.', 'Empurre o quadril para cima ate o corpo ficar reto.', 'Contraia os gluteos no fim.', 'Desca controlando.'] },
        'abducao de quadril': { f: 'abductors/lever-seated-hip-abduction.gif', d: ['Sente-se com os pes nas plataformas e costas no apoio.', 'Abra as pernas contra a resistencia contraindo os gluteos.', 'Segure a contracao no fim.', 'Volte controlando.'] },
        'extensao de quadril na polia': { f: 'glutes/cable-standing-hip-extension.gif', d: ['Fique de frente a polia amarrada no tornozelo.', 'Estique a perna para tras contraindo o gluteo.', 'Mantenha o tronco firme sem arquear a lombar.', 'Volte controlando.'] },
        'gluteo na maquina': { f: 'glutes/lever-hip-extension-v-2.gif', d: ['Apoie o peito na maquina e ajuste a perna no apoio.', 'Estique a perna para tras ate o fim.', 'Contraia o gluteo no topo.', 'Volte controlando sem soltar.'] },

        /* Abdomen */
        'abdominal supra': { f: 'abs/crunch-floor.gif', d: ['Deite de costas com os joelhos flexionados.', 'Coloque as maos atras da cabeca ou cruzadas no peito.', 'Ergue os ombros do chao contraindo o abdomem.', 'Desca controlando sem puxar o pescoco.'] },
        'abdominal infra': { f: 'abs/reverse-crunch.gif', d: ['Deite de costas com as maos ao lado do corpo.', 'Ergue os pes e traz os joelhos em direcao ao peito.', 'Ergue levemente o quadril do chao contraindo a parte baixa.', 'Volte controlando sem balancar.'] },
        'abdominal na polia': { f: 'abs/cable-kneeling-crunch.gif', d: ['Ajoelhe-se de frente a polia alta segurando a corda atras do pescoco.', 'Flexione o tronco para baixo contraindo o abdomem.', 'Sem mover os quadris.', 'Volte controlando ate alongar.'] },
        'abdominal na maquina': { f: 'abs/lever-seated-crunch.gif', d: ['Sente-se com as costas no apoio e pegue as alcadas.', 'Flexione o tronco para frente contraindo o abdomem.', 'Volte controlando.', 'Sem puxar com os bracos.'] },
        'elevacao de pernas': { f: 'abs/lying-leg-raise-flat-bench.gif', d: ['Deite de costas segurando o banco acima da cabeca.', 'Ergue as pernas retas ate ficarem verticais.', 'Ergue levemente o quadril do banco no topo.', 'Desca as pernas sem tocar o banco.'] },
        'crunch na maquina': { f: 'abs/lever-seated-crunch-chest-pad.gif', d: ['Sente-se com o peito encostado no apoio.', 'Flexione o tronco para frente contraindo o abdomem.', 'Volte controlando.', 'Ajuste o peso para conseguir amplitude completa.'] },
        'prancha': { f: 'abs/weighted-front-plank.gif', d: ['Apoie os antebraços e as pontas dos pes no chao.', 'Mantenha o corpo reto da cabeca aos calcanhares.', 'Contraia abdomem e gluteos sem afundar a lombar.', 'Segure pelo tempo indicado respirando.'] },
        'prancha lateral': { f: 'abs/side-bridge-v-2.gif', d: ['Deite de lado apoiado no antebraço e nos pes.', 'Ergue o quadril alinhando o corpo em linha reta.', 'Segure contra o chao sem deixar o quadril cair.', 'Troque de lado.'] },
        'v-ups': { f: 'abs/jackknife-sit-up.gif', d: ['Deite de costas com bracos e pernas estendidos.', 'Ergue pernas e tronco ao mesmo tempo tocando os pes com as maos.', 'Forma de V com o corpo.', 'Desca controlando.'] },
        'russian twist': { f: 'abs/russian-twist.gif', d: ['Sente-se com o tronco levemente inclinado atras e pes elevados.', 'Gire o tronco tocando o chao ao lado com as maos.', 'Alterne os lados controlando.', 'Mantenha a lombar reta.'] },
        'bicycle crunch': { f: 'abs/air-bike.gif', d: ['Deite de costas com as maos atras da cabeca.', 'Traga um cotovelo em direcao ao joelho oposto estendendo o outro.', 'Alterne os lados em movimento continuo.', 'Sem puxar o pescoco.'] },

        /* Panturrilha */
        'elevacao de panturrilha em pe': { f: 'calves/barbell-standing-calf-raise.gif', d: ['Fique em pe com a barra nos ombros ou na maquina.', 'Suba os calcanhares o maximo possivel contraindo a panturrilha.', 'Segure no topo por 1 segundo.', 'Desca ate alongar sem deixar o peso cair.'] },
        'elevacao de panturrilha sentado': { f: 'calves/barbell-seated-calf-raise.gif', d: ['Sente-se com os joelhos a 90 graus e a almofada sobre as coxas.', 'Suba os calcanhares contraindo a panturrilha.', 'Segure no topo.', 'Desca controlando ate sentir o alongamento.'] },
        'panturrilha na leg press': { f: 'calves/sled-calf-press-on-leg-press.gif', d: ['Deite na leg press com os pes na base da plataforma.', 'Estique so os joelhos e suba os calcanhares.', 'Segure no topo contraindo a panturrilha.', 'Desca os calcanhares ate o alongamento.'] },
        'panturrilha na maquina': { f: 'calves/lever-standing-calf-raise.gif', d: ['Posicione-se na maquina com os ombros sob as almofadas.', 'Suba os calcanhares o maximo possivel.', 'Segure a contracao no fim.', 'Desca controlando ate o alongamento completo.'] }
    },

    init() {
        document.getElementById('btn-close-guide').addEventListener('click', () => this.hide());
        document.getElementById('guide-modal').addEventListener('click', (e) => {
            if (e.target.id === 'guide-modal') this.hide();
        });
    },

    show(exerciseName) {
        const name = String(exerciseName || '').trim();
        if (!name) return;

        const entry = this.MAP[Storage.nameKey(name)] || null;
        const ytUrl = 'https://www.youtube.com/results?search_query=' +
            encodeURIComponent(name + ' como fazer treino');

        document.getElementById('guide-title').textContent = name;
        document.getElementById('guide-youtube').setAttribute('href', ytUrl);

        const img = document.getElementById('guide-gif');
        const loading = document.getElementById('guide-loading');
        const note = document.getElementById('guide-note');
        const steps = document.getElementById('guide-steps');

        steps.innerHTML = (entry && entry.d)
            ? entry.d.map(s => `<li>${this.escapeHtml(s)}</li>`).join('')
            : '';

        img.onload = null;
        img.onerror = null;
        img.removeAttribute('src');
        img.classList.add('hidden');
        note.classList.add('hidden');

        if (!entry) {
            loading.classList.add('hidden');
            note.textContent = 'Sem animacao cadastrada para este exercicio. Use o video abaixo.';
            note.classList.remove('hidden');
        } else {
            loading.classList.remove('hidden');
            img.onload = () => {
                loading.classList.add('hidden');
                img.classList.remove('hidden');
            };
            img.onerror = () => {
                loading.classList.add('hidden');
                img.classList.add('hidden');
                note.textContent = 'Animacao indisponivel (sem internet?). Use o video abaixo.';
                note.classList.remove('hidden');
            };
            img.src = this.BASE + '/' + entry.f;
        }

        document.getElementById('guide-modal').classList.add('active');
    },

    hide() {
        const img = document.getElementById('guide-gif');
        img.onload = null;
        img.onerror = null;
        img.removeAttribute('src');
        img.classList.add('hidden');
        document.getElementById('guide-modal').classList.remove('active');
    },

    escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
};
