document.addEventListener('DOMContentLoaded', function() {
    
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const navbar = document.querySelector('.navbar');

    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });

    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-15px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const animateElements = document.querySelectorAll('.service-card, .stat-item, .contact-item');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    const statNumbers = document.querySelectorAll('.stat-number');
    const animateCounter = (element) => {
        const target = parseInt(element.getAttribute('data-target'));
        const increment = target / 100;
        let current = 0;
        
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                element.textContent = Math.ceil(current);
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target;
            }
        };
        
        updateCounter();
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(stat => {
        statsObserver.observe(stat);
    });


    const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
    smoothScrollLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            if (targetId === '#') return;
            
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    const parallaxElements = document.querySelectorAll('.hero-bg, .floating-card');
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        parallaxElements.forEach(el => {
            const speed = 0.5;
            el.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });

    const videoWrapper = document.querySelector('.video-container');
    if (videoWrapper) {
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'scale(1)';
                }
            });
        }, { threshold: 0.3 });

        videoWrapper.style.opacity = '0';
        videoWrapper.style.transform = 'scale(0.9)';
        videoWrapper.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        videoObserver.observe(videoWrapper);
    }

    const cursorFollower = document.createElement('div');
    cursorFollower.style.cssText = `
        position: fixed;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: rgba(0, 212, 212, 0.5);
        pointer-events: none;
        z-index: 9999;
        transition: transform 0.15s ease;
        display: none;
    `;
    document.body.appendChild(cursorFollower);

    document.addEventListener('mousemove', (e) => {
        cursorFollower.style.display = 'block';
        cursorFollower.style.left = e.clientX - 10 + 'px';
        cursorFollower.style.top = e.clientY - 10 + 'px';
    });

    const interactiveElements = document.querySelectorAll('a, button, .service-card');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorFollower.style.transform = 'scale(2)';
            cursorFollower.style.background = 'rgba(92, 225, 230, 0.7)';
        });
        
        el.addEventListener('mouseleave', () => {
            cursorFollower.style.transform = 'scale(1)';
            cursorFollower.style.background = 'rgba(0, 212, 212, 0.5)';
        });
    });

    const heroCard = document.querySelector('.card-front');
    if (heroCard) {
        let mouseX = 0;
        let mouseY = 0;
        let cardX = 0;
        let cardY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 20;
            mouseY = (e.clientY / window.innerHeight - 0.5) * 20;
        });

        function animateCard() {
            cardX += (mouseX - cardX) * 0.1;
            cardY += (mouseY - cardY) * 0.1;
            
            heroCard.style.transform = `rotateY(${cardX}deg) rotateX(${-cardY}deg)`;
            requestAnimationFrame(animateCard);
        }
        
        animateCard();
    }

    const scrollReveal = () => {
        const reveals = document.querySelectorAll('.about-text, .about-image');
        
        reveals.forEach(reveal => {
            const windowHeight = window.innerHeight;
            const revealTop = reveal.getBoundingClientRect().top;
            const revealPoint = 150;
            
            if (revealTop < windowHeight - revealPoint) {
                reveal.style.opacity = '1';
                reveal.style.transform = 'translateX(0)';
            }
        });
    };

    const aboutText = document.querySelector('.about-text');
    const aboutImage = document.querySelector('.about-image');
    
    if (aboutText && aboutImage) {
        aboutText.style.opacity = '0';
        aboutText.style.transform = 'translateX(-50px)';
        aboutText.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        
        aboutImage.style.opacity = '0';
        aboutImage.style.transform = 'translateX(50px)';
        aboutImage.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    }

    window.addEventListener('scroll', scrollReveal);


    let scrollTimeout;
    window.addEventListener('scroll', () => {
        document.body.style.pointerEvents = 'none';
        
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            document.body.style.pointerEvents = 'auto';
        }, 100);
    });

    const videoContainers = document.querySelectorAll('.video-testimonial-container');

    videoContainers.forEach(container => {
        const video = container.querySelector('.testimonial-video');
        const overlay = container.querySelector('.play-button-overlay');

        if (video && overlay) {
            container.addEventListener('click', function(e) {
                if (e.target.tagName !== 'VIDEO') {
                    if (video.paused) {
                        video.play();
                    } else {
                        video.pause();
                    }
                }
            });

            video.addEventListener('play', function() {
                overlay.style.opacity = '0';
                video.setAttribute('data-playing', 'true');
            });

            video.addEventListener('pause', function() {
                overlay.style.opacity = '1';
                video.removeAttribute('data-playing');
            });

            video.addEventListener('ended', function() {
                overlay.style.opacity = '1';
                video.removeAttribute('data-playing');
            });
        }
    });

    const servicesData = {
        fisioterapia: {
            title: 'Fisioterapia',
            image: 'servicos/fisioterapia.jpg',
            description: `
                <h3>Transforme sua vida com tratamentos de excelência</h3>
                <p>Nossa fisioterapia é baseada em evidências científicas e focada em resultados duradouros. Trabalhamos com técnicas modernas e comprovadas para promover sua recuperação completa.</p>
                
                <h3>O que tratamos:</h3>
                <ul>
                    <li>Dores na coluna (lombar, cervical e torácica)</li>
                    <li>Lesões esportivas e reabilitação funcional</li>
                    <li>Pós-operatório ortopédico</li>
                    <li>Dores articulares (joelho, ombro, quadril)</li>
                    <li>Problemas posturais</li>
                    <li>Reabilitação neurológica</li>
                </ul>
                
                <h3>Nossas técnicas incluem:</h3>
                <ul>
                    <li>Terapia manual especializada</li>
                    <li>Exercícios terapêuticos personalizados</li>
                    <li>Pilates clínico</li>
                    <li>Estabilização segmentar vertebral</li>
                    <li>Recursos eletroterapêuticos</li>
                </ul>
                
                <p><strong>Resultados comprovados:</strong> 95% dos nossos pacientes apresentam melhora significativa já nas primeiras sessões.</p>
            `,
            whatsapp: 'Fisioterapia'
        },
        ortopedia: {
            title: 'Ortopedia',
            image: 'servicos/ortopedia.png',
            description: `
                <h3>Cuidados especializados para seu sistema musculoesquelético</h3>
                <p>Oferecemos tratamento ortopédico integrado com foco na prevenção e reabilitação de lesões do aparelho locomotor.</p>
                
                <h3>Especialidades:</h3>
                <ul>
                    <li>Avaliação e diagnóstico ortopédico</li>
                    <li>Tratamento de fraturas e luxações</li>
                    <li>Lesões de ligamentos e tendões</li>
                    <li>Problemas de cartilagem</li>
                    <li>Doenças degenerativas (artrose, osteoporose)</li>
                    <li>Deformidades ósseas e posturais</li>
                </ul>
                
                <h3>Abordagem integrada:</h3>
                <p>Trabalhamos em conjunto com fisioterapeutas e outros especialistas para garantir o melhor resultado no seu tratamento, combinando técnicas conservadoras e orientações precisas.</p>
                
                <p><strong>Prevenção é nossa prioridade:</strong> Orientamos sobre ergonomia, postura e exercícios preventivos para evitar futuras lesões.</p>
            `,
            whatsapp: 'Ortopedia'
        },
        osteopatia: {
            title: 'Osteopatia',
            image: 'servicos/Osteopatia.jpeg',
            description: `
                <h3>Equilíbrio e bem-estar através de técnicas manuais avançadas</h3>
                <p>A osteopatia é uma abordagem terapêutica que trata o corpo como um todo, buscando a causa raiz dos problemas e não apenas os sintomas.</p>
                
                <h3>Benefícios da Osteopatia:</h3>
                <ul>
                    <li>Alívio de dores crônicas e agudas</li>
                    <li>Melhora da mobilidade articular</li>
                    <li>Redução de tensões musculares</li>
                    <li>Equilíbrio do sistema nervoso</li>
                    <li>Melhora da circulação sanguínea</li>
                    <li>Otimização da função visceral</li>
                </ul>
                
                <h3>Indicações:</h3>
                <ul>
                    <li>Dores de cabeça e enxaquecas</li>
                    <li>Problemas digestivos</li>
                    <li>Alterações respiratórias</li>
                    <li>Distúrbios do sono</li>
                    <li>Estresse e ansiedade</li>
                    <li>Problemas posturais complexos</li>
                </ul>
                
                <p><strong>Tratamento holístico:</strong> Nossa equipe é especializada pela Escola de Osteopatia de Madrid, garantindo excelência técnica e resultados superiores.</p>
            `,
            whatsapp: 'Osteopatia'
        },
        terapias: {
            title: 'Terapias Manuais',
            image: 'servicos/terapias Manuais.jpg',
            description: `
                <h3>Técnicas manuais especializadas para seu bem-estar</h3>
                <p>Combinamos diversas técnicas de terapia manual para proporcionar alívio imediato e resultados duradouros.</p>
                
                <h3>Técnicas utilizadas:</h3>
                <ul>
                    <li>Liberação miofascial</li>
                    <li>Massagem terapêutica</li>
                    <li>Mobilização articular</li>
                    <li>Técnicas de energia muscular</li>
                    <li>Pompagem</li>
                    <li>Manipulação vertebral</li>
                </ul>
                
                <h3>Indicações:</h3>
                <ul>
                    <li>Tensão muscular crônica</li>
                    <li>Pontos gatilho (trigger points)</li>
                    <li>Restrições de movimento</li>
                    <li>Dores musculares e articulares</li>
                    <li>Estresse físico e mental</li>
                    <li>Recuperação pós-exercício</li>
                </ul>
                
                <p><strong>Abordagem personalizada:</strong> Cada sessão é única e adaptada às suas necessidades específicas, garantindo máximo conforto e eficácia.</p>
            `,
            whatsapp: 'Terapias Manuais'
        },
        psicologia: {
            title: 'Psicologia',
            image: 'servicos/Psicologia.jpg',
            description: `
                <h3>Cuidado com sua saúde mental e emocional</h3>
                <p>Oferecemos apoio psicológico profissional para ajudá-lo a superar desafios emocionais e desenvolver uma vida mais equilibrada e feliz.</p>
                
                <h3>Áreas de atuação:</h3>
                <ul>
                    <li>Ansiedade e transtornos de pânico</li>
                    <li>Depressão e transtornos de humor</li>
                    <li>Estresse e burnout</li>
                    <li>Relacionamentos e conflitos familiares</li>
                    <li>Autoestima e desenvolvimento pessoal</li>
                    <li>Traumas e luto</li>
                </ul>
                
                <h3>Abordagens terapêuticas:</h3>
                <ul>
                    <li>Terapia Cognitivo-Comportamental (TCC)</li>
                    <li>Psicoterapia integrativa</li>
                    <li>Orientação familiar</li>
                    <li>Psicoterapia breve</li>
                    <li>Técnicas de mindfulness e relaxamento</li>
                </ul>
                
                <p><strong>Ambiente acolhedor:</strong> Garantimos um espaço seguro e confidencial onde você pode se expressar livremente e encontrar o suporte necessário para sua jornada de bem-estar emocional.</p>
            `,
            whatsapp: 'Psicologia'
        },
        odontologia: {
            title: 'Odontologia',
            image: 'servicos/Odontologia.jpg',
            description: `
                <h3>Saúde bucal e sorrisos transformadores</h3>
                <p>Cuidados odontológicos completos com tecnologia de ponta e profissionais experientes para garantir sua saúde bucal e estética dental.</p>
                
                <h3>Serviços oferecidos:</h3>
                <ul>
                    <li>Clínica geral e check-up dental</li>
                    <li>Limpeza e profilaxia</li>
                    <li>Tratamento de cáries e restaurações</li>
                    <li>Tratamento de canal (endodontia)</li>
                    <li>Periodontia (tratamento de gengivas)</li>
                    <li>Extrações e cirurgias bucais</li>
                </ul>
                
                <h3>Odontologia estética:</h3>
                <ul>
                    <li>Clareamento dental</li>
                    <li>Lentes de contato e facetas</li>
                    <li>Harmonização orofacial</li>
                    <li>Próteses dentárias</li>
                    <li>Ortodontia e alinhadores</li>
                </ul>
                
                <p><strong>Tecnologia avançada:</strong> Utilizamos equipamentos modernos e técnicas minimamente invasivas para proporcionar conforto e resultados excepcionais.</p>
            `,
            whatsapp: 'Odontologia'
        },
        nutricao: {
            title: 'Nutrição',
            image: 'servicos/Nutricao.jpg',
            description: `
                <h3>Alimentação saudável para uma vida plena</h3>
                <p>Orientação nutricional personalizada baseada em evidências científicas para ajudá-lo a alcançar seus objetivos de saúde e bem-estar.</p>
                
                <h3>Especialidades:</h3>
                <ul>
                    <li>Emagrecimento saudável e sustentável</li>
                    <li>Ganho de massa muscular</li>
                    <li>Nutrição esportiva</li>
                    <li>Reeducação alimentar</li>
                    <li>Nutrição clínica (diabetes, hipertensão, etc.)</li>
                    <li>Nutrição funcional e integrativa</li>
                </ul>
                
                <h3>Nossa abordagem:</h3>
                <ul>
                    <li>Avaliação nutricional completa</li>
                    <li>Plano alimentar individualizado</li>
                    <li>Educação nutricional</li>
                    <li>Acompanhamento periódico</li>
                    <li>Ajustes conforme necessidade</li>
                    <li>Orientação para toda a família</li>
                </ul>
                
                <p><strong>Resultados duradouros:</strong> Nosso foco não é apenas em dietas restritivas, mas em criar hábitos alimentares saudáveis e sustentáveis para toda a vida.</p>
            `,
            whatsapp: 'Nutrição'
        },
        quiropraxia: {
            title: 'Quiropraxia',
            image: 'servicos/Quiropraxia.jpeg',
            description: `
                <h3>Ajustes vertebrais para alívio e mobilidade</h3>
                <p>A quiropraxia é uma técnica especializada que corrige desalinhamentos da coluna vertebral, promovendo alívio de dores e melhor função do sistema nervoso.</p>
                
                <h3>Benefícios da Quiropraxia:</h3>
                <ul>
                    <li>Alívio imediato de dores na coluna</li>
                    <li>Melhora da postura</li>
                    <li>Aumento da mobilidade articular</li>
                    <li>Redução de dores de cabeça</li>
                    <li>Melhora do equilíbrio e coordenação</li>
                    <li>Otimização do sistema nervoso</li>
                </ul>
                
                <h3>Tratamos:</h3>
                <ul>
                    <li>Hérnias de disco</li>
                    <li>Ciática e dor no nervo ciático</li>
                    <li>Dores cervicais e torcicolo</li>
                    <li>Dores lombares crônicas</li>
                    <li>Subluxações vertebrais</li>
                    <li>Problemas posturais</li>
                </ul>
                
                <p><strong>Técnica segura e eficaz:</strong> Nossos profissionais são capacitados em técnicas quiropráticas modernas e seguras, garantindo ajustes precisos e confortáveis.</p>
            `,
            whatsapp: 'Quiropraxia'
        },
        podoposturologia: {
            title: 'Podoposturologia',
            image: 'servicos/Podoposturologia.jpg',
            description: `
                <h3>Postura correta começa pelos pés</h3>
                <p>A podoposturologia é uma especialidade que analisa e corrige problemas posturais através do estudo e tratamento dos pés, base de sustentação do corpo.</p>
                
                <h3>O que é Podoposturologia:</h3>
                <p>É a ciência que estuda a relação entre os pés e a postura corporal, utilizando palmilhas posturais personalizadas para corrigir desequilíbrios e promover alinhamento adequado.</p>
                
                <h3>Indicações:</h3>
                <ul>
                    <li>Dores nos pés e tornozelos</li>
                    <li>Fascite plantar e esporão de calcâneo</li>
                    <li>Dores no joelho, quadril e coluna</li>
                    <li>Pé plano ou cavo</li>
                    <li>Alterações na pisada</li>
                    <li>Problemas posturais complexos</li>
                </ul>
                
                <h3>Tratamento inclui:</h3>
                <ul>
                    <li>Avaliação postural computadorizada</li>
                    <li>Análise da pisada (baropodometria)</li>
                    <li>Confecção de palmilhas posturais personalizadas</li>
                    <li>Exercícios de reequilíbrio postural</li>
                    <li>Orientações para calçados adequados</li>
                </ul>
                
                <p><strong>Tecnologia avançada:</strong> Utilizamos equipamentos de última geração para análise precisa e confecção de palmilhas totalmente personalizadas às suas necessidades.</p>
            `,
            whatsapp: 'Podoposturologia'
        }
    };

    const modal = document.getElementById('serviceModal');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalWhatsApp = document.getElementById('modalWhatsApp');
    const modalClose = document.querySelector('.modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');

    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', function() {
            const serviceType = this.getAttribute('data-service');
            const service = servicesData[serviceType];
            
            if (service) {
                modalTitle.textContent = service.title;
                modalImage.src = service.image;
                modalDescription.innerHTML = service.description;
                modalWhatsApp.href = `https://wa.me/5595991126876?text=Olá, gostaria de saber mais sobre ${service.whatsapp}`;
                
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    const fileInput = document.getElementById('curriculo');
    const fileLabel = document.getElementById('fileLabel');
    const fileName = document.getElementById('fileName');

    function sanitizeFileName(name) {
        return name.replace(/[^a-zA-Z0-9._-]/g, '_').substring(0, 100);
    }

    function validateFileExtension(filename) {
        const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
        return extension === '.pdf';
    }

    function validatePDFSignature(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                const arr = new Uint8Array(e.target.result).subarray(0, 5);
                let header = '';
                for (let i = 0; i < arr.length; i++) {
                    header += arr[i].toString(16).padStart(2, '0');
                }
                const isPDF = (arr[0] === 0x25 && arr[1] === 0x50 && arr[2] === 0x44 && arr[3] === 0x46);
                resolve(isPDF);
            };
            reader.onerror = function() {
                resolve(false);
            };
            reader.readAsArrayBuffer(file.slice(0, 5));
        });
    }

    function validateFileSecurity(file) {
        const blockedExtensions = [
            /\.exe$/i, /\.bat$/i, /\.cmd$/i, /\.com$/i, /\.pif$/i,
            /\.scr$/i, /\.vbs$/i, /\.js$/i, /\.jar$/i, /\.zip$/i,
            /\.rar$/i, /\.7z$/i, /\.msi$/i, /\.app$/i, /\.deb$/i,
            /\.rpm$/i, /\.dmg$/i, /\.pkg$/i, /\.sh$/i, /\.bin$/i,
            /\.apk$/i, /\.dll$/i, /\.sys$/i, /\.iso$/i, /\.doc$/i,
            /\.docx$/i, /\.xls$/i, /\.xlsx$/i, /\.ppt$/i, /\.pptx$/i,
            /\.html$/i, /\.htm$/i, /\.php$/i, /\.asp$/i, /\.aspx$/i
        ];

        for (let pattern of blockedExtensions) {
            if (pattern.test(file.name)) {
                return false;
            }
        }

        if (!/\.pdf$/i.test(file.name)) {
            return false;
        }

        const doubleDotPattern = /\.[^.]+\./;
        if (doubleDotPattern.test(file.name)) {
            return false;
        }

        if (file.name.includes('..')) {
            return false;
        }

        if (file.name.length > 100) {
            return false;
        }

        const suspiciousChars = /[<>:"|?*\x00-\x1F]/;
        if (suspiciousChars.test(file.name)) {
            return false;
        }

        return true;
    }

    if (fileInput) {
        fileInput.addEventListener('change', async function(e) {
            const file = e.target.files[0];
            if (file) {
                const minSize = 5 * 1024;
                const maxSize = 2 * 1024 * 1024;
                
                if (file.size < minSize) {
                    fileName.textContent = 'Erro: Arquivo muito pequeno (mínimo 5KB)';
                    fileName.style.color = '#dc3545';
                    fileInput.value = '';
                    return;
                }

                if (file.size > maxSize) {
                    fileName.textContent = 'Erro: Arquivo excede o limite de 2MB';
                    fileName.style.color = '#dc3545';
                    fileInput.value = '';
                    return;
                }

                if (!validateFileExtension(file.name)) {
                    fileName.textContent = 'Erro: Extensão inválida. Use apenas arquivos PDF';
                    fileName.style.color = '#dc3545';
                    fileInput.value = '';
                    return;
                }

                if (!validateFileSecurity(file)) {
                    fileName.textContent = 'Erro: Arquivo bloqueado por segurança';
                    fileName.style.color = '#dc3545';
                    fileInput.value = '';
                    return;
                }

                if (file.type !== 'application/pdf') {
                    fileName.textContent = 'Erro: Formato de arquivo inválido';
                    fileName.style.color = '#dc3545';
                    fileInput.value = '';
                    return;
                }

                fileName.textContent = 'Validando arquivo...';
                fileName.style.color = '#666';

                const isValidPDF = await validatePDFSignature(file);
                
                if (!isValidPDF) {
                    fileName.textContent = 'Erro: Arquivo corrompido ou inválido';
                    fileName.style.color = '#dc3545';
                    fileInput.value = '';
                    return;
                }

                const sanitizedName = sanitizeFileName(file.name);
                fileName.textContent = `${sanitizedName} (${(file.size / 1024 / 1024).toFixed(2)} MB) - Validado`;
                fileName.style.color = 'var(--primary-purple)';
            }
        });

        fileInput.addEventListener('drop', function(e) {
            e.preventDefault();
            fileName.textContent = 'Por favor, use o botão para selecionar o arquivo';
            fileName.style.color = '#dc3545';
        });

        fileInput.addEventListener('dragover', function(e) {
            e.preventDefault();
        });
    }

    const nomeInput = document.getElementById('nome');
    if (nomeInput) {
        nomeInput.addEventListener('input', function(e) {
            let value = e.target.value;
            value = value.replace(/[^a-zA-ZàáâãäåèéêëìíîïòóôõöùúûüýÿÀÁÂÃÄÅÈÉÊËÌÍÎÏÒÓÔÕÖÙÚÛÜÝŸçÇñÑ\s]/g, '');
            value = value.replace(/\s{2,}/g, ' ');
            e.target.value = value;
        });

        nomeInput.addEventListener('keypress', function(e) {
            const char = String.fromCharCode(e.which || e.keyCode);
            const regex = /^[a-zA-ZàáâãäåèéêëìíîïòóôõöùúûüýÿÀÁÂÃÄÅÈÉÊËÌÍÎÏÒÓÔÕÖÙÚÛÜÝŸçÇñÑ\s]$/;
            
            if (!regex.test(char)) {
                e.preventDefault();
                return false;
            }
        });

        nomeInput.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedText = (e.clipboardData || window.clipboardData).getData('text');
            const cleanedText = pastedText.replace(/[^a-zA-ZàáâãäåèéêëìíîïòóôõöùúûüýÿÀÁÂÃÄÅÈÉÊËÌÍÎÏÒÓÔÕÖÙÚÛÜÝŸçÇñÑ\s]/g, '').replace(/\s{2,}/g, ' ');
            
            const start = nomeInput.selectionStart;
            const end = nomeInput.selectionEnd;
            const currentValue = nomeInput.value;
            nomeInput.value = currentValue.substring(0, start) + cleanedText + currentValue.substring(end);
            
            const newPosition = start + cleanedText.length;
            nomeInput.setSelectionRange(newPosition, newPosition);
        });
    }

    const telefoneInput = document.getElementById('telefone');
    if (telefoneInput) {
        telefoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length > 11) {
                value = value.substring(0, 11);
            }
            
            let formatted = '';
            
            if (value.length > 0) {
                if (value.length <= 2) {
                    formatted = `(${value}`;
                } else if (value.length <= 6) {
                    formatted = `(${value.substring(0, 2)}) ${value.substring(2)}`;
                } else if (value.length <= 10) {
                    formatted = `(${value.substring(0, 2)}) ${value.substring(2, 6)}-${value.substring(6)}`;
                } else {
                    formatted = `(${value.substring(0, 2)}) ${value.substring(2, 7)}-${value.substring(7, 11)}`;
                }
            }
            
            e.target.value = formatted;
        });

        telefoneInput.addEventListener('keypress', function(e) {
            const char = String.fromCharCode(e.which || e.keyCode);
            const currentNumbers = e.target.value.replace(/\D/g, '');
            
            if (!/^[0-9]$/.test(char)) {
                e.preventDefault();
                return false;
            }
            
            if (currentNumbers.length >= 11) {
                e.preventDefault();
                return false;
            }
        });

        telefoneInput.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedText = (e.clipboardData || window.clipboardData).getData('text');
            const numbers = pastedText.replace(/\D/g, '').substring(0, 11);
            
            let formatted = '';
            if (numbers.length > 0) {
                if (numbers.length <= 2) {
                    formatted = `(${numbers}`;
                } else if (numbers.length <= 6) {
                    formatted = `(${numbers.substring(0, 2)}) ${numbers.substring(2)}`;
                } else if (numbers.length <= 10) {
                    formatted = `(${numbers.substring(0, 2)}) ${numbers.substring(2, 6)}-${numbers.substring(6)}`;
                } else {
                    formatted = `(${numbers.substring(0, 2)}) ${numbers.substring(2, 7)}-${numbers.substring(7, 11)}`;
                }
            }
            
            telefoneInput.value = formatted;
        });
    }

    const resumeForm = document.getElementById('resumeForm');
    const formMessage = document.getElementById('formMessage');
    let lastSubmitTime = 0;
    let submissionCount = 0;

    function sanitizeInput(input) {
        const temp = document.createElement('div');
        temp.textContent = input;
        return temp.innerHTML;
    }

    function validatePhoneNumber(phone) {
        const numbers = phone.replace(/\D/g, '');
        const phoneRegex = /^[0-9]{10,11}$/;
        return phoneRegex.test(numbers);
    }

    function validateName(name) {
        if (name.length < 3 || name.length > 100) {
            return false;
        }
        const nameRegex = /^[a-zA-ZàáâãäåèéêëìíîïòóôõöùúûüýÿÀÁÂÃÄÅÈÉÊËÌÍÎÏÒÓÔÕÖÙÚÛÜÝŸçÇñÑ\s]+$/;
        if (!nameRegex.test(name)) {
            return false;
        }
        if (/\s{2,}/.test(name)) {
            return false;
        }
        if (/^\s|\s$/.test(name)) {
            return false;
        }
        return true;
    }

    function checkRateLimit() {
        const now = Date.now();
        const timeSinceLastSubmit = now - lastSubmitTime;
        
        if (timeSinceLastSubmit < 10000) {
            submissionCount++;
            if (submissionCount > 3) {
                return false;
            }
        } else {
            submissionCount = 0;
        }
        
        lastSubmitTime = now;
        return true;
    }

    if (resumeForm) {
        resumeForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (!checkRateLimit()) {
                showMessage('Aguarde alguns segundos antes de enviar novamente.', 'error');
                return;
            }

            const formData = new FormData(resumeForm);
            const file = fileInput.files[0];

            if (!file) {
                showMessage('Por favor, anexe seu currículo em PDF.', 'error');
                return;
            }

            if (file.type !== 'application/pdf') {
                showMessage('Erro: Apenas arquivos PDF são aceitos.', 'error');
                fileInput.value = '';
                fileName.textContent = '';
                return;
            }

            if (!validateFileExtension(file.name)) {
                showMessage('Erro: A extensão do arquivo deve ser .pdf', 'error');
                fileInput.value = '';
                fileName.textContent = '';
                return;
            }

            if (!validateFileSecurity(file)) {
                showMessage('Erro: Arquivo bloqueado por segurança.', 'error');
                fileInput.value = '';
                fileName.textContent = '';
                return;
            }

            if (file.size > 2 * 1024 * 1024 || file.size < 5 * 1024) {
                showMessage('Erro: O arquivo deve ter entre 5KB e 2MB.', 'error');
                fileInput.value = '';
                fileName.textContent = '';
                return;
            }

            fileName.textContent = 'Validando arquivo...';
            fileName.style.color = '#666';

            const isValidPDF = await validatePDFSignature(file);
            
            if (!isValidPDF) {
                showMessage('Erro: Arquivo corrompido ou inválido.', 'error');
                fileInput.value = '';
                fileName.textContent = '';
                return;
            }

            const nome = sanitizeInput(formData.get('nome').trim());
            let telefone = sanitizeInput(formData.get('telefone').trim());
            telefone = telefone.replace(/\D/g, '');
            const area = formData.get('area');

            if (!validateName(nome)) {
                showMessage('Nome inválido. Use apenas letras e espaços (mínimo 3 caracteres).', 'error');
                return;
            }

            if (!validatePhoneNumber(telefone)) {
                showMessage('Telefone inválido. Digite um número válido.', 'error');
                return;
            }

            if (!area || area === '') {
                showMessage('Por favor, selecione uma área de interesse.', 'error');
                return;
            }

            showLoading('Enviando candidatura...');

            try {
                const response = await fetch('submit_curriculo.php', {
                    method: 'POST',
                    body: formData
                });
                let data = null;
                try { data = await response.json(); } catch (_) {}
                if (!response.ok || !data || !data.ok) {
                    const msg = data ? (data.error || data.detalhe || 'Falha ao enviar') : `Falha ao enviar (HTTP ${response.status})`;
                    if (window.Swal && Swal.isVisible()) { Swal.close(); }
                    showMessage(`Erro: ${msg}`, 'error');
                    return;
                }

                if (window.Swal && Swal.isVisible()) { Swal.close(); }
                showMessage(`Candidatura salva com sucesso. Protocolo: ${data.id}`, 'success');
                resumeForm.reset();
                fileName.textContent = '';
            } catch (err) {
                if (window.Swal && Swal.isVisible()) { Swal.close(); }
                showMessage('Erro ao enviar sua candidatura. Tente novamente.', 'error');
            }
        });
    }

    function showMessage(message, type) {
        if (window.Swal && typeof Swal.fire === 'function') {
            const icon = type === 'error' ? 'error' : (type === 'success' ? 'success' : 'info');
            Swal.fire({
                icon,
                title: icon === 'success' ? 'Tudo certo' : (icon === 'error' ? 'Ops' : 'Atenção'),
                text: String(message),
                confirmButtonText: 'OK',
                confirmButtonColor: '#6b5b95'
            });
            return;
        }
        // Fallback simples
        formMessage.textContent = message;
        formMessage.className = `form-message ${type}`;
        setTimeout(() => { formMessage.className = 'form-message'; }, 5000);
    }

    function showLoading(message) {
        if (window.Swal && typeof Swal.fire === 'function') {
            Swal.fire({
                title: String(message || 'Enviando...'),
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); }
            });
            return;
        }
        // Fallback simples
        formMessage.textContent = String(message || 'Enviando...');
        formMessage.className = 'form-message';
    }

    // logs suprimidos em produção
});
