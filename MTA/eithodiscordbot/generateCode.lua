-----------------------------------------------------------------
-- Generowanie kodu łączenia
-- Autor: Eitho
-- Data: prawdopodobnie 2018, nie pamiętam już


function generateString ( len )
    local allowed = { { 48, 57 }, { 65, 90 }, { 97, 122 } }
    if tonumber ( len ) then
        math.randomseed ( getTickCount () )
        local str = ""
        for i = 1, len do
            local charlist = allowed[math.random ( 1, 3 )]
            str = str .. string.char ( math.random ( charlist[1], charlist[2] ) )
        end
        return str
    end
    return false
end

addCommandHandler('discord', function(plr)
    if (not getElementData(plr, 'player:uid')) then return end -- zmien na swoje
    local lastTime = getElementData(plr, 'LastDiscordConnectionAttempt'); -- tu tez mozesz cos lepszego ogarnac bo pisalem ten kod 4 lata temu, wtedy jeszcze sie uzywalo elementdata z off sync
    if (lastTime and (getTickCount() - lastTime) < 5000) then
        outputChatBox('Nie możesz używać tak często tej komendy.', plr, 255, 0, 0);
        return;
    end
    setElementData(plr, 'LastDiscordConnectionAttempt', getTickCount(), false);
    local isCodeAlreadyGenerated = exports['sr-db']:dbGet('SELECT * FROM discordcodes WHERE mta_uid=?', getElementData(plr, 'player:uid')); -- zmien na swoj export
    if (isCodeAlreadyGenerated and #isCodeAlreadyGenerated > 0) then
        if (isCodeAlreadyGenerated[1].discord_id) then
            outputChatBox('✘#ffffff Twoje konto jest już połączone z kontem #01579B'..isCodeAlreadyGenerated[1].discord_username..'#ffffff na Discordzie!', plr, 255, 0, 0, true);
            outputChatBox('✘#ffffff Połączenie nastąpiło: '..isCodeAlreadyGenerated[1].discordConnectionTime, plr, 255, 0, 0, true);
        else
            outputChatBox('✘#ffffff Twój kod połączenia został już utworzony, ale nie był nigdy użyty do połączenia kont. Jeśli chcesz utworzyć nowy kod łączenia, napisz do któregoś z Właścicieli.', plr, 255, 0, 0, true);
            outputChatBox('✘#ffffff Data stworzenia kodu łączenia: '..isCodeAlreadyGenerated[1].generationTime, plr, 255, 0, 0, true);
        end
        return;
    end
    local code = generateString(8);
    exports['sr-db']:dbSet('INSERT INTO discordcodes (mta_uid, code) VALUES (?, ?);', getElementData(plr, 'player:uid'), code); -- zmien na swoj export i na swoją elementdate
    outputChatBox('✔#ffffff Pomyślnie wygenerowano kod łączenia. Zapisz go, ponieważ nie możesz go utworzyć drugi raz. Użyj go na naszym discordzie, wpisując #01579B/połącz <twój kod>', plr, 0, 255, 0, true);
    outputChatBox('✔#ffffff Twój kod: #01579B'..code, plr, 0, 255, 0, true);
end)