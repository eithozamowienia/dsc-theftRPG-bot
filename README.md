# dsc-theftRPG-bot
## Jak to włączyć?
1. Zainstaluj zależności `npm install`
2. Utwórz plik `config-secret.js` z treścią:
```js
module.exports = {
	token: 'token discord',
}
```
3. Zaimportuj do bazy danych strukturę z `dbstructure.txt`
4. Wrzuć pliki z folderu MTA/ na serwer w MTA - w pliku `webhook.lua` zamień link do webhooka na swój.
5. Wpisz w konsoli serwera
```
addaccount eithodiscordbot {twojehasło}
authserial eithodiscordbot httppass
```
i uzupełnij ustawienia w `config.js` (prod) tak jak tutaj: https://imgur.com/a/meaNzpt

6. Uzupełnij dane do bazy danych, ID serwera Discord, ID kanału z logami na serwerze w `config.js`
7. Włącz! `node main.js`
