/*
	Author: Eitho
	based on https://github.com/4O4/node-mtasa/blob/master/src/client.ts
	DO NOT DISTRIBUTE THIS RESOURCE.
*/

const axios = require('axios').default;

class Client {
	constructor(IP = '127.0.0.1', port = 22005, user = 'eithodiscordbot', password = 'haslo', authcode) {
		if (typeof IP != 'object') {
			if (!authcode) throw new Error('pajacu a authcode to gdzie masz');
			this.IP = IP;
			this.port = port;
			this.user = user;
			this.password = password;
			this.authcode = authcode;
		} else {
			const settings = IP;
			if (!settings?.authcode) throw new Error('brak authcode');
			this.IP = settings.ip;
			this.port = settings.port;
			this.user = 'eithodiscordbot';
			this.password = settings.password;
			this.authcode = settings.authcode;
		}
		this.resources = {};
		this.resources = this.#createResourcesProxy();
	}

	#createResourcesProxy() {
		return new Proxy(this.resources, {
			get: (target, resourceName) => {
				return this.#createProceduresProxy(resourceName);
			}
		})
	}

	#createProceduresProxy(resourceName) {
		return new Proxy({}, {
			get: (target, procedureName) => {
				return (...args) => {
					return this.postMTA(resourceName, procedureName, ...args);
				}
			}
		})
	}

	async postMTA(resourceName, procedureName, ...args) {
		const url = `http://${this.IP}:${this.port}/${resourceName}/call/${procedureName}`;
		const result = await axios({
			method: 'POST',
			url: url,
			data: args,
			auth: {
				username: this.user,
				password: this.password + this.authcode
			}
		}).catch(error => {
			console.log(error);
			if (error.code == 'ECONNREFUSED') {
				return {error: true, errorType: 'serverOFF'};
			}
			if (error?.response?.status == 404) {
				return {error: true, errorType: 'resourceNotFound'};
			}
		});
		if (!result) {
			return {error: true, errorType: 'unknownError'};
		}
		if (result.error) return result;
		const data = result.data;
		if (data.includes('error:')) {
			if (data.includes('not running'))
				return {error: true, errorType: 'resourceNotRunning'};
			if (data.includes('invalid function'))
				return {error: true, errorType: 'invalidFunctionName'};
			if (data.includes('not found'))
				return {error: true, errorType: 'functionNotFound'};
			return {error: true, errorType: data};
		}
		return data[0];
	}

}

module.exports = Client;