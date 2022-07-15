const secret = require('./config-secret.js');
const config = {
	...secret,
	creator: '358259479525195776',
	colors: {
		blue: '#1E90FF',
		green: '#32CD32',
		green2: '#369078',
		orange: '#C75C22',
		orange2: '#FF5700',
		red: '#C72222',
		paleRed: '#CD5C5C',
		white: '#FFFFFE',
		yellow: '#FFFF00',
		discord: '#2f3136'
	},
	embedImages: {
		success: 'https://i.imgur.com/ATS5JiO.png',
		error: 'https://i.imgur.com/Q4sN7mB.png',
		hourGlass: 'https://i.imgur.com/RAmE2kg.png',
		questionOrange: 'https://i.imgur.com/MKLEdVO.png',
		questionBlue: 'https://i.imgur.com/7sn8t99.png',
		pollGif: 'https://i.imgur.com/vZRvG5N.gif'
	},
	MTAScriptName: 'zamowienie20220713',
	environment: 'dev',
	dev: {
		server: '996937494291558471',
		channels: {
			logs: '996937522473087026',
		},
		db: {
			host: 'localhost',
			port: 3306,
			user: 'root',
			password: '',
			database: 'zamowienie_20220713'
		},
		mta: {
			ip: '127.0.0.1',
			port: '22005',
			password: 'haslo',
			authcode: '6030320'
		}
	},
	prod: {
		server: '970356655952920626',
		channels: {
			logs: ''
		},
		db: {
			host: '',
			port: '',
			dbname: 'db_85156',
			login: '',
			password: ''
		},
		mta: {
			ip: '',
			port: '',
			password: '',
			authcode: ''
		}
	}
}

module.exports = config;