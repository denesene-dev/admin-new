import _404Icon from "@/icons/NotFoundIcon"
import _500Icon from "@/icons/SSR_Error"

import Head from "next/head"
import Link from "next/link"

import { Text, Button } from "@nextui-org/react"

const config = {
    404: {
        title: "Sayfa Bulunamadı",
        desc: "Böyle bir sayfa yok, sayfa hiç var olmamış ya da taşınmış olabilir."
    },
    500: {
        title: "Beklenmedik Hata",
        desc: "Ana sayfaya dönebilir ya da yetkili ile iletişime geçebilirsiniz."
    },
    button: {
        text: "Ana Sayfaya Dön",
        url: "/"
    }
}

const CustomError = ({ statusCode = 404 }) => {
    const relatedContent = (key) => config[statusCode][key]
    const title = relatedContent("title")
    const desc = relatedContent("desc")

    const imageSizes = { width: 250, height: 250 }

    return (
        <>
            <Head>
                <title>{title} - DNSN ADMIN</title>
            </Head>
            <div className="w-full h-full flex items-center justify-center gap-4 flex-col">
                {statusCode === 404 ? <_404Icon {...imageSizes} /> : <_500Icon {...imageSizes} />}
                <div className="text-center">
                    <Text h2>{title}</Text>
                    <Text p>{desc}</Text>
                </div>
                <Link href={config.button.url}>
                    <Button bordered shadow color="primary" auto>
                        {config.button.text}
                    </Button>
                </Link>
            </div>
        </>
    )
}

export default CustomError