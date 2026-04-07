<script lang="ts">
    import { MessageSquare } from "lucide-svelte";
</script>

<footer>
    <div class="footer-content">
        <div class="branding">
            <img
                src="/icons/FRCGames.svg"
                alt="FRCGames"
                width="24"
                height="24"
            />
            <span>FRCGames</span>
        </div>

        <div class="links">
            <a
                href="https://discord.gg/nNAxHCFSsS"
                target="_blank"
                rel="noopener noreferrer"
                class="discord-link"
            >
                <MessageSquare size={18} />
                <span>Join our Discord</span>
            </a>
        </div>

        <p class="copyright">
            &copy; {new Date().getFullYear()} FRCGames. Built for the community.
        </p>
    </div>
</footer>

<style>
    footer {
        margin-top: auto;
        padding: 4rem 1.5rem 2rem;
        background: linear-gradient(
            to bottom,
            transparent,
            rgba(15, 23, 42, 0.8)
        );
    }

    .footer-content {
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.5rem;
        border-top: 1px solid rgba(255, 255, 255, 0.05);
        padding-top: 2rem;
    }

    .branding {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        opacity: 0.6;
        font-weight: 700;
        letter-spacing: -0.5px;
    }

    .branding img {
        filter: invert(1);
    }

    .discord-link {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        background: rgba(88, 101, 242, 0.1);
        color: #5865f2;
        padding: 0.6rem 1.25rem;
        border-radius: 99px;
        text-decoration: none;
        font-weight: 700;
        font-size: 0.9rem;
        transition: all 0.2s ease;
        border: 1px solid rgba(88, 101, 242, 0.2);
    }

    .discord-link:hover {
        background: rgba(88, 101, 242, 0.2);
        transform: translateY(-2px);
    }

    .copyright {
        font-size: 0.85rem;
        opacity: 0.4;
        margin: 0;
    }
</style>
