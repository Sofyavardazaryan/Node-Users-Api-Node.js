const EventEmitter = require ('events')

const emitter = new EventEmitter()

emitter.on('Valod', (chunk) => {

})

emitter.emit('Valod', "Asa Barev")