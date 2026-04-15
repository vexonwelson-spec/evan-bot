const { 
    Client, 
    GatewayIntentBits, 
    AttachmentBuilder, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    ActivityType, 
    PermissionFlagsBits, 
    ChannelType 
} = require('discord.js');

// استعمل هاد المكتبة حيت هي اللي كتمشي مع Discloud
const Canvas = require('@napi-rs/canvas');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers 
    ] 
});

// --- Configuration ---
const WELCOME_CHANNEL_ID = '1494026999273099344'; 
const VERIFY_CHANNEL_ID = '1494026864749183079';
const ROLE_ID = '1494035731885199400'; 
const TICKET_CATEGORY_ID = '1494031631584202752';

client.once('ready', () => {
    console.log(`✅ ${client.user.tag} IS ONLINE!`);
    client.user.setActivity('Evan Community', { type: ActivityType.Watching });
});

// --- Welcome Canvas System ---
client.on('guildMemberAdd', async (member) => {
    const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if (!channel) return;

    try {
        const canvas = Canvas.createCanvas(1024, 1024);
        const ctx = canvas.getContext('2d');

        const backgroundUrl = 'https://i.ibb.co/p6mS87V2/Welcome.png'; // رابط الصورة مختصر
        const background = await Canvas.loadImage(backgroundUrl);
        ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.beginPath();
        ctx.arc(268, 628, 125, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

        const avatar = await Canvas.loadImage(member.user.displayAvatarURL({ extension: 'jpg', size: 512 }));
        ctx.drawImage(avatar, 143, 503, 250, 250); 
        ctx.restore();

        ctx.font = 'bold 50px sans-serif';
        ctx.fillStyle = '#ffffff'; 
        ctx.textAlign = 'center';
        ctx.fillText(member.user.username, 268, 820);

        const attachment = new AttachmentBuilder(await canvas.encode('png'), { name: 'welcome.png' });
        
        await channel.send({ 
            content: `Welcome ${member} to **𝙀𝙫𝙖𝙣 𝘾𝙤𝙢𝙢𝙪𝙣𝙞𝙩𝙮**!`, 
            files: [attachment] 
        });
    } catch (error) {
        console.error('Welcome Error:', error);
    }
});

// --- Interaction Handler (Verify & Ticket) ---
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    // حل مشكل Échec de l'interaction في Verify
    if (interaction.customId === 'verify_btn') {
        try {
            await interaction.deferReply({ ephemeral: true }); 
            const role = interaction.guild.roles.cache.get(ROLE_ID);
            if (!role) return interaction.editReply({ content: '❌ Role not found!' });

            await interaction.member.roles.add(role);
            await interaction.editReply({ content: '✅ Verification successful!' });
        } catch (err) {
            console.error(err);
        }
    }

    if (interaction.customId === 'open_ticket') {
        try {
            const channelName = `ticket-${interaction.user.username}`;
            const ticketChannel = await interaction.guild.channels.create({
                name: channelName,
                type: ChannelType.GuildText,
                parent: TICKET_CATEGORY_ID,
                permissionOverwrites: [
                    { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
                ],
            });
            await interaction.reply({ content: `✅ Ticket created: ${ticketChannel}`, ephemeral: true });
            const ticketEmbed = new EmbedBuilder()
                .setTitle('Ticket Opened')
                .setDescription(`Hello ${interaction.user}, please wait for staff.`)
                .setColor('#5865F2');
            ticketChannel.send({ embeds: [ticketEmbed] });
        } catch (err) {
            console.error(err);
        }
    }
});

// --- Commands System ---
client.on('messageCreate', async message => {
    if (message.author.bot) return;

    if (message.content === '!ping') message.reply('Pong! 🏓');

    if (message.content.startsWith('!clear')) {
        if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) return;
        const amount = parseInt(message.content.split(' ')[1]);
        if (isNaN(amount) || amount <= 0 || amount > 100) return message.reply('⚠️ 1-100');
        await message.channel.bulkDelete(amount + 1, true);
    }

    if (message.content === '!setup-verify') {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) return;
        const embed = new EmbedBuilder()
            .setTitle('🛡️ Verification')
            .setDescription('Click the button below to verify.')
            .setImage('https://securitybot.gg/verify-banner.png')
            .setColor('#2b2d31');
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('verify_btn').setLabel('Verify ✅').setStyle(ButtonStyle.Success)
        );
        message.channel.send({ embeds: [embed], components: [row] });
    }
});

client.login('MTQ5NDAwNzIzOTgxNDU0NTUyOQ.GWq2qe.cJdrIpdHNXGb1TrpDVZiFzlY7S9yFA8w68kBqg');