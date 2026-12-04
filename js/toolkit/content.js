window.AndiToolkit = {};
AndiToolkit.stages = [
  {
    "name": "Conceive",
    "color": "#d3b4ff",
    "questions": {
      "es": [
        "¿Identificamos qué problema queremos resolver y para qué grupo de usuarios?",
        "¿Tenemos evidencia directa de que el problema ocurre y afecta a ese grupo?",
        "¿Entendemos cómo lo resuelven hoy y qué les cuesta en tiempo, dinero o esfuerzo?",
        "¿Sabemos por qué vale la pena atender esta oportunidad ahora?",
        "¿Definimos qué resultado para el usuario mostraría que estamos resolviendo el problema?"
      ],
      "en": [
        "Have we identified the problem we want to solve and the users who experience it?",
        "Do we have direct evidence that this problem occurs and affects those users?",
        "Do we understand how they solve it today and what it costs them in time, money, or effort?",
        "Do we know why this opportunity is worth addressing now?",
        "Have we defined the user outcome that would show we are solving the problem?"
      ]
    }
  },
  {
    "name": "Plan",
    "color": "#aabfff",
    "questions": {
      "es": [
        "¿Elegimos un enfoque para la solución y contrastamos sus supuestos principales?",
        "¿Acordamos qué incluir en la primera versión y qué dejar para después?",
        "¿Definimos las métricas de éxito y cómo las vamos a medir?",
        "¿Confirmamos que el equipo tiene capacidad, responsables y fechas realistas?",
        "¿Identificamos las dependencias y los riesgos que podrían bloquear el desarrollo?"
      ],
      "en": [
        "Have we chosen an approach and tested its main assumptions?",
        "Have we agreed on what to include in the first version and what to defer?",
        "Have we defined success metrics and how we will measure them?",
        "Have we confirmed team capacity, ownership, and realistic dates?",
        "Have we identified dependencies and risks that could block development?"
      ]
    }
  },
  {
    "name": "Develop",
    "color": "#8fe1fa",
    "questions": {
      "es": [
        "¿Construimos el alcance acordado y se puede recorrer el flujo principal de principio a fin?",
        "¿El equipo revisó e integró los cambios en una versión de prueba?",
        "¿Funcionan las integraciones necesarias para probar los flujos principales?",
        "¿Hay casos de prueba y criterios de aceptación para cada flujo prioritario?",
        "¿La versión se puede instalar o desplegar en el entorno de pruebas con los datos necesarios?"
      ],
      "en": [
        "Have we built the agreed scope and verified that the main workflow runs end to end?",
        "Has the team reviewed and integrated the changes into a test build?",
        "Do the integrations needed to test the main workflows work?",
        "Do we have test cases and acceptance criteria for each priority workflow?",
        "Can we deploy or install the build in the test environment with the data we need?"
      ]
    }
  },
  {
    "name": "Quality",
    "color": "#a1e8ca",
    "questions": {
      "es": [
        "¿La versión candidata cumple los criterios de aceptación en los flujos esenciales?",
        "¿Probamos los casos límite y los flujos existentes que podrían verse afectados?",
        "¿Verificamos los requisitos aplicables de seguridad, privacidad, accesibilidad y rendimiento?",
        "¿Resolvimos los defectos que bloquean el lanzamiento y documentamos los riesgos que quedan?",
        "¿El equipo responsable revisó los resultados y dejó registrada su aprobación?"
      ],
      "en": [
        "Does the release candidate meet the acceptance criteria for essential workflows?",
        "Have we tested edge cases and existing workflows that could be affected?",
        "Have we checked the applicable security, privacy, accessibility, and performance requirements?",
        "Have we fixed release-blocking defects and documented the remaining risks?",
        "Has the responsible team reviewed the results and recorded its approval?"
      ]
    }
  },
  {
    "name": "Launch",
    "color": "#f2e295",
    "questions": {
      "es": [
        "¿Definimos quién recibe la versión, cuándo y en qué orden?",
        "¿Están preparados el despliegue y la reversión si algo falla?",
        "¿Tenemos alertas activas y umbrales claros para continuar, pausar o revertir?",
        "¿Los usuarios y el equipo de soporte recibieron la información necesaria para el lanzamiento?",
        "¿Comprobamos que el primer grupo puede usar el producto y que el lanzamiento se mantiene estable?"
      ],
      "en": [
        "Have we defined who gets the release, when, and in what order?",
        "Are deployment and rollback ready if something goes wrong?",
        "Are alerts active and are the thresholds for continuing, pausing, or rolling back clear?",
        "Do users and support teams have the information they need for launch?",
        "Have we confirmed that the first group can use the product and that the launch is stable?"
      ]
    }
  },
  {
    "name": "Deliver",
    "color": "#ffc297",
    "questions": {
      "es": [
        "¿Medimos el uso y el valor entregado durante el periodo acordado?",
        "¿Recogimos comentarios de usuarios y del equipo que da soporte al producto?",
        "¿Evaluamos el costo de mantener el producto frente al valor que sigue generando?",
        "¿Comparamos las opciones de mantener, mejorar, reemplazar o retirar el producto?",
        "¿Existe una decisión aprobada de retiro con responsables identificados?"
      ],
      "en": [
        "Have we measured usage and delivered value over the agreed period?",
        "Have we gathered feedback from users and the team that supports the product?",
        "Have we compared the cost of maintaining the product with the value it still delivers?",
        "Have we compared the options to maintain, improve, replace, or retire the product?",
        "Has the decision to retire the product been approved, with owners assigned?"
      ]
    }
  },
  {
    "name": "Retire",
    "color": "#f5aed6",
    "questions": {
      "es": [
        "¿Notificamos el retiro a los usuarios y equipos afectados con tiempo suficiente?",
        "¿Los usuarios afectados completaron la migración o recibieron una alternativa acordada?",
        "¿Resolvimos el acceso, la exportación y la conservación o eliminación de datos según corresponda?",
        "¿Desactivamos las integraciones, los accesos y los recursos que el producto ya no necesita?",
        "¿Confirmamos el cierre con los responsables y documentamos los aprendizajes?"
      ],
      "en": [
        "Did we notify affected users and teams about the retirement with enough notice?",
        "Have affected users completed migration or received an agreed alternative?",
        "Have we addressed data access, export, and retention or deletion as needed?",
        "Have we disabled integrations, access, and resources the product no longer needs?",
        "Have we confirmed closure with the responsible teams and documented what we learned?"
      ]
    }
  }
];

AndiToolkit.messages = {
  en: {
    build: 'Build product', reset: 'Back to start', optional: 'Optional explanation',
    choices: [
      { text: 'Yes', points: 20, prompt: 'Why yes?' },
      { text: 'Partly', points: 10, prompt: 'Why is this only partly met?' },
      { text: 'No', points: 0, prompt: 'Why not?' }
    ],
    next: name => 'Next stage: ' + name,
    previous: name => 'Previous stage: ' + name,
    restart: 'Start again at Conceive',
    goal: name => 'Check whether you’re ready to move on to ' + name + '.',
    retireGoal: 'Check whether you’re ready to close out the product retirement.',
    status: {
      unassessed: 'Not assessed', far: 'More work needed', progress: 'In progress',
      close: 'Almost ready', ready: 'Ready to advance', retired: 'Ready to close out retirement'
    },
    readiness: score => score + '% ready.',
    pending: count => count + ' of 5 unanswered.',
    incomplete: count => 'Criteria to complete: ' + count + '.',
    validated: 'All five criteria are validated.',
    exporting: 'Generating the report…',
    exported: 'Report ready. The PDF download has started.',
    exportError: 'The PDF couldn’t be generated. Try again.',
    report: {
      file: 'product-lifecycle-validation-report.pdf',
      banner: 'PRODUCT LIFECYCLE', title: 'Validation report',
      metadata: 'Readiness and answers by stage',
      date: date => 'Stage assessment | ' + date,
      summary: (answered, ready) => answered + ' of 35 questions answered | ' + ready + ' of 7 stages validated',
      scoring: 'Yes = 20 points. Partly = 10. No = 0. Unanswered questions are pending and add no points. Five Yes answers validate a stage.',
      details: (score, answered) => score + '% ready | ' + answered + ' of 5 answered',
      answer: 'Answer: ', reason: 'Explanation: ', blankAnswer: 'Unanswered',
      blankReason: 'No explanation provided',
      help: 'Need help with validation?',
      offer: 'Get in touch to review the results and decide what to validate before moving forward.',
      subject: 'Help with product validation'
    }
  },
  es: {
    build: 'Construir producto', reset: 'Volver al inicio', optional: 'Justificación opcional',
    choices: [
      { text: 'Sí', points: 20, prompt: '¿Por qué sí?' },
      { text: 'Parcial', points: 10, prompt: '¿Por qué solo se cumple en parte?' },
      { text: 'No', points: 0, prompt: '¿Por qué no?' }
    ],
    next: name => 'Siguiente etapa: ' + name,
    previous: name => 'Etapa anterior: ' + name,
    restart: 'Reiniciar el recorrido en Conceive',
    goal: name => 'Comprueba si puedes pasar a ' + name + '.',
    retireGoal: 'Comprueba si puedes dar por cerrado el retiro del producto.',
    status: {
      unassessed: 'Sin evaluar', far: 'Aún falta', progress: 'En progreso',
      close: 'Cerca', ready: 'Listo para avanzar', retired: 'Listo para cerrar el retiro'
    },
    readiness: score => score + '% de preparación.',
    pending: count => 'Sin responder: ' + count + ' de 5.',
    incomplete: count => 'Criterios por completar: ' + count + '.',
    validated: 'Los cinco criterios están validados.',
    exporting: 'Generando el informe…',
    exported: 'Informe listo. Se inició la descarga del PDF.',
    exportError: 'No se pudo generar el PDF. Intenta nuevamente.',
    report: {
      file: 'informe-ciclo-de-vida-del-producto.pdf',
      banner: 'CICLO DE VIDA DEL PRODUCTO', title: 'Informe de validación',
      metadata: 'Estado de preparación y respuestas por etapa',
      date: date => 'Evaluación por etapa | ' + date,
      summary: (answered, ready) => answered + ' de 35 preguntas respondidas | ' + ready + ' de 7 etapas validadas',
      scoring: 'Sí = 20 puntos. Parcial = 10. No = 0. Las preguntas sin respuesta quedan pendientes y no suman. Cinco respuestas afirmativas validan una etapa.',
      details: (score, answered) => score + '% de preparación | ' + answered + ' de 5 respondidas',
      answer: 'Respuesta: ', reason: 'Justificación: ', blankAnswer: 'Sin respuesta',
      blankReason: 'Sin justificación registrada',
      help: '¿Necesitas ayuda con la validación?',
      offer: 'Escríbeme si quieres revisar los resultados de este informe y decidir qué validar antes de avanzar.',
      subject: 'Asistencia con la validación de producto'
    }
  }
};
