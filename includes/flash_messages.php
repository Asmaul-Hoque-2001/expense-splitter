<?php
if (!empty($_SESSION['flash'])):
    foreach ($_SESSION['flash'] as $flash):
        $type = sanitizeOutput($flash['type']);
        $message = sanitizeOutput($flash['message']);
        ?>
        <div class="alert alert-<?php echo $type; ?> mt-3" role="alert">
            <?php echo $message; ?>
        </div>
        <?php
    endforeach;
    unset($_SESSION['flash']);
endif;
