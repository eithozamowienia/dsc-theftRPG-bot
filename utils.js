function hasAdminPermissions(guildMember) {
	if (guildMember.id == '358259479525195776')
		return true;
	return false;
}

function dli(x,a,b,c){ // original author: AFX / Wielebny
	if (x == 1) return a;
	if ((x%10 > 1) && (x%10 < 5) && (!((x%100 >= 10) && (x%100 <=21)))) return b;
	return c;
}

function formatTime(min, comma, withoutdays, lang = 'pl') {
	let days = Math.floor(min/1440);
	if (withoutdays)
		days = 0;
	else
		min %= 1440;
	const hours = Math.floor(min/60);
	const minutes = Math.floor(min%60);
	if (comma)
		var separatingString = ', ';
	else
		var separatingString = ' ';

	var response = '';
	if (lang == 'pl') {
		if (days > 0)
			response += `${days} ${dli(days, 'dzień', 'dni', 'dni')}${(hours || minutes) ? separatingString : ''}`;
		if (hours > 0)
			response += `${hours} ${dli(hours, 'godzina', 'godziny', 'godzin')}${minutes ? separatingString : ''}`;
		if (minutes > 0)
			response += `${minutes} ${dli(minutes, 'minuta', 'minuty', 'minut')}`;
	} else {
		if (days > 0)
			response = `${days} ${days > 1 ? 'days' : 'day'}${(hours || minutes) ? separatingString : ''}`;
		if (hours > 0)
			response += `${hours} ${hours > 1 ? 'hours' : 'hour'}${minutes ? separatingString : ''}`;
		if (minutes > 0)
			response += `${minutes} ${minutes > 1 ? 'minutes' : 'minute'}`;
	}
	return response;
}

function toHHMMSS(secs) {
    const sec_num = parseInt(secs, 10)
    const hours   = Math.floor(sec_num / 3600)
    const minutes = Math.floor(sec_num / 60) % 60
    const seconds = sec_num % 60

    return [hours,minutes,seconds]
        .map(v => v < 10 ? "0" + v : v)
        .filter((v,i) => v !== "00" || i > 0)
        .join(":")
}

function isEmoji(str) {
	const regex_emoji = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{1F9B0}-\u{1F9B3}]/u;
	return regex_emoji.test(str);
}

function getContentFromCodeBlock(string) {
	const regex = /```(?:js)?\n(.*?)\n```/gs;
	const match = regex.exec(string);
	if (match) return match[1].trim();
	return false;
}

function chunk(arr, size) {
	return Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
		arr.slice(i * size, i * size + size)
	);
}

function groupBy(list, keyGetter) {
    const map = new Map();
    list.forEach((item) => {
         const key = keyGetter(item);
         const collection = map.get(key);
         if (!collection) {
             map.set(key, [item]);
         } else {
             collection.push(item);
         }
    });
    return map;
}

function emojisToOldStyleText(text) {
	const externalEmojiRegex = /<:\w+:\d+>/g;
	const match = text.match(externalEmojiRegex);
	if (match) {
		for (const emojiText of match) {
			text = text.replace(emojiText, '');
		}
	}
	const emojis = {
		'🙂': ':)',
		'😀': ':D',
		'😄': ':D',
		'😆': ':xD:',
		'😐': ':|',
		'😦': ':(',
		'☹️': ':(',
		'🙁': ':(',
		'😠': ':(',
		'😂': ':DD',
		'😮': ':o'
	}
	for (const emoji in emojis) {
		text = text.replaceAll(emoji, emojis[emoji]);
	}
	return text;
}

function componentToHex(c) {
	c = parseInt(c);
	const hex = c.toString(16);
	return hex.length == 1 ? "0" + hex : hex;
}
  
function rgbToHex(r, g, b) {
	return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
}

function removeHex(string) {
	return string.replaceAll(/#[a-fA-F0-9]{6}/g, '');
}

module.exports = {
	hasAdminPermissions,
	dli,
	formatTime,
	toHHMMSS,
	isEmoji,
	getContentFromCodeBlock,
	chunk,
	groupBy,
	emojisToOldStyleText,
	rgbToHex,
	removeHex
}